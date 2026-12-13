// Draws the factory onto the canvas. Reads the state, never changes it.

function fitView(width, height) {
  const tile = Math.max(1, Math.floor(Math.min(width / MAP.cols, height / MAP.rows)));
  return {
    tile,
    x: Math.floor((width - tile * MAP.cols) / 2),
    y: Math.floor((height - tile * MAP.rows) / 2),
    width,
    height,
  };
}

function draw(ctx, state, view, ui) {
  ctx.clearRect(0, 0, view.width, view.height);
  ctx.save();
  ctx.translate(view.x, view.y);
  drawGround(ctx, state, view.tile);

  for (let y = 0; y < MAP.rows; y++) {
    for (let x = 0; x < MAP.cols; x++) {
      const building = buildingAt(state, x, y);
      if (building) drawBuilding(ctx, building, x, y, view.tile);
    }
  }

  // Items go on top of every building, so one never slides under the next tile.
  for (let y = 0; y < MAP.rows; y++) {
    for (let x = 0; x < MAP.cols; x++) {
      const building = buildingAt(state, x, y);
      if (building?.item) drawBeltItem(ctx, building, x, y, view.tile);
    }
  }

  if (ui.hover) drawCursor(ctx, state, ui, view.tile);
  ctx.restore();
}

function drawGround(ctx, state, tile) {
  for (let y = 0; y < MAP.rows; y++) {
    for (let x = 0; x < MAP.cols; x++) {
      const ore = oreAt(state, x, y);
      ctx.fillStyle = ore ? ORE_COLORS[ore] : "#2a2a2a";
      ctx.fillRect(x * tile, y * tile, tile - 1, tile - 1);
    }
  }
  drawOreLabels(ctx, tile);
}

// Names each patch on the row above it, where miners won't cover the words.
function drawOreLabels(ctx, tile) {
  ctx.font = `bold ${tile * 0.45}px system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const { ore, x, y, w } of MAP.patches) {
    ctx.fillStyle = ITEMS[ore].color;
    ctx.fillText(ITEMS[ore].name.toUpperCase(), (x + w / 2) * tile, (y - 0.5) * tile);
  }
}

function drawBuilding(ctx, building, x, y, tile) {
  const info = BUILDINGS[building.type];
  ctx.save();
  // Draw around the tile's centre, facing east, and let rotation do the rest.
  ctx.translate((x + 0.5) * tile, (y + 0.5) * tile);
  ctx.rotate((building.dir * Math.PI) / 2);
  ctx.scale(tile, tile);

  ctx.fillStyle = info.color;
  if (building.type === "belt") {
    ctx.fillRect(-0.5, -0.36, 1, 0.72);
    ctx.strokeStyle = "#8a8a8a";
    ctx.lineWidth = 0.07;
    ctx.beginPath();
    ctx.moveTo(-0.1, -0.18);
    ctx.lineTo(0.1, 0);
    ctx.lineTo(-0.1, 0.18);
    ctx.stroke();
  } else {
    ctx.fillRect(-0.42, -0.42, 0.84, 0.84);
    // The notch marks the side that items come out of. Markets only take things in.
    if (building.type !== "market") {
      ctx.fillStyle = "#f4f4f4";
      ctx.beginPath();
      ctx.moveTo(0.5, 0);
      ctx.lineTo(0.28, -0.16);
      ctx.lineTo(0.28, 0.16);
      ctx.fill();
    }
    ctx.rotate((-building.dir * Math.PI) / 2); // keep the letter upright
    ctx.fillStyle = "#1e1e1e";
    ctx.font = "bold 0.42px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(info.label, 0, 0.02);
    // A bar along the bottom shows how far a machine has got.
    if (info.time && (!info.recipes || building.making)) {
      ctx.fillRect(-0.32, 0.27, 0.64 * (building.timer / info.time), 0.09);
    }
  }
  ctx.restore();
}

// An item comes in from one edge to the middle, then leaves the way the belt faces.
function drawBeltItem(ctx, belt, x, y, tile) {
  const { type, progress, from } = belt.item;
  const dir = DIRS[progress < 0.5 ? from : belt.dir];
  const offset = progress - 0.5;
  drawItem(ctx, type, (x + 0.5 + dir.x * offset) * tile, (y + 0.5 + dir.y * offset) * tile, tile);
}

function drawItem(ctx, type, cx, cy, tile) {
  const { color, shape } = ITEMS[type];
  const r = tile * 0.18;
  ctx.fillStyle = color;
  ctx.strokeStyle = "#111";
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (shape === "circle") ctx.arc(cx, cy, r, 0, Math.PI * 2);
  else if (shape === "square") ctx.rect(cx - r, cy - r, r * 2, r * 2);
  else {
    ctx.moveTo(cx, cy - r * 1.3);
    ctx.lineTo(cx + r * 1.3, cy);
    ctx.lineTo(cx, cy + r * 1.3);
    ctx.lineTo(cx - r * 1.3, cy);
    ctx.closePath();
  }
  ctx.fill();
  ctx.stroke();
}

// A see-through preview of what a click would build.
function drawCursor(ctx, state, ui, tile) {
  const { x, y } = ui.hover;
  const existing = buildingAt(state, x, y);
  if (!existing) {
    ctx.globalAlpha = 0.5;
    drawBuilding(ctx, { type: ui.tool, dir: ui.dir, timer: 0 }, x, y, tile);
    ctx.globalAlpha = 1;
  }
  const blocked = !existing && placementProblem(state, ui.tool, x, y);
  ctx.strokeStyle = blocked ? "#ff5555" : "#ffffff";
  ctx.lineWidth = 2;
  ctx.strokeRect(x * tile + 1, y * tile + 1, tile - 3, tile - 3);
}
