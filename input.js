// Mouse, keyboard and toolbar. Turns what the player does into changes to the factory.

// What players are told about a building.
function describe(type) {
  const { name, cost, time, about } = BUILDINGS[type];
  return `${name} (${cost ? "$" + cost : "free"}): ${about.replace("{time}", time)}`;
}

// Returns a function that keeps the money, prices and hint text up to date.
function setupInput(canvas, toolbar, state, ui, getView) {
  const types = Object.keys(BUILDINGS);
  const buttons = new Map();
  let drag = null; // { erase, x, y } while a mouse button is held
  let pointed = null; // the building type of the toolbar button under the mouse

  function selectTool(type) {
    ui.tool = type;
    for (const [name, button] of buttons) {
      button.setAttribute("aria-pressed", String(name === type));
    }
  }

  types.forEach((type, i) => {
    const button = document.createElement("button");
    button.type = "button";
    const { name, cost } = BUILDINGS[type];
    button.textContent = `${i + 1}  ${name}  ${cost ? "$" + cost : "free"}`;
    button.addEventListener("click", () => selectTool(type));
    button.addEventListener("pointerenter", () => (pointed = type));
    button.addEventListener("pointerleave", () => (pointed = null));
    toolbar.append(button);
    buttons.set(type, button);
  });
  selectTool(types[0]);

  function tileAt(event) {
    const view = getView();
    const box = canvas.getBoundingClientRect();
    const x = Math.floor((event.clientX - box.left - view.x) / view.tile);
    const y = Math.floor((event.clientY - box.top - view.y) / view.tile);
    return inMap(x, y) ? { x, y } : null;
  }

  // Move a drag one tile. Belts turn to follow the direction of the drag.
  function dragStep(x, y) {
    if (drag.erase) {
      remove(state, x, y);
    } else if (ui.tool === "belt") {
      const dir = DIRS.findIndex((d) => d.x === x - drag.x && d.y === y - drag.y);
      const previous = buildingAt(state, drag.x, drag.y);
      if (previous && previous.type === "belt") previous.dir = dir;
      ui.dir = dir;
      place(state, "belt", x, y, dir);
    } else {
      place(state, ui.tool, x, y, ui.dir);
    }
    drag.x = x;
    drag.y = y;
  }

  canvas.addEventListener("pointerdown", (event) => {
    const at = tileAt(event);
    if (!at || (event.button !== 0 && event.button !== 2)) return;
    canvas.setPointerCapture(event.pointerId);
    drag = { erase: event.button === 2, x: at.x, y: at.y };
    if (drag.erase) remove(state, at.x, at.y);
    else place(state, ui.tool, at.x, at.y, ui.dir);
  });

  canvas.addEventListener("pointermove", (event) => {
    ui.hover = tileAt(event);
    if (!drag || !ui.hover) return;
    // A fast mouse skips tiles, so walk there one neighbour at a time.
    while (drag.x !== ui.hover.x || drag.y !== ui.hover.y) {
      const dx = Math.sign(ui.hover.x - drag.x);
      dragStep(drag.x + dx, drag.y + (dx ? 0 : Math.sign(ui.hover.y - drag.y)));
    }
  });

  const endDrag = () => (drag = null);
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("pointerleave", () => (ui.hover = null));
  canvas.addEventListener("contextmenu", (event) => event.preventDefault());

  window.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    // The help panel covers the factory, so keys shouldn't change it from behind.
    if (document.querySelector("dialog[open]")) return;
    const type = types[Number(event.key) - 1];
    if (type) {
      selectTool(type);
    } else if (event.key.toLowerCase() === "r") {
      // Turns the building under the mouse, or else the next one placed.
      const building = ui.hover && buildingAt(state, ui.hover.x, ui.hover.y);
      if (building) building.dir = (building.dir + 1) % 4;
      else ui.dir = (ui.dir + 1) % 4;
    }
  });

  const money = document.getElementById("money");
  const hint = document.getElementById("hint");
  const usual = hint.textContent;

  return function refresh() {
    money.textContent = `$${state.money}`;
    for (const [type, button] of buttons) {
      button.classList.toggle("unaffordable", BUILDINGS[type].cost > state.money);
    }
    const text = hintText() || usual;
    if (hint.textContent !== text) hint.textContent = text;
  };

  // About whatever is under the mouse, or why the chosen building can't go there.
  function hintText() {
    if (pointed) return describe(pointed);
    const at = ui.hover;
    if (!at) return null;
    const building = buildingAt(state, at.x, at.y);
    if (building) return describe(building.type);
    const problem = placementProblem(state, ui.tool, at.x, at.y);
    if (problem) return problem;
    const ore = oreAt(state, at.x, at.y);
    return ore && `${ITEMS[ore].name}: put a miner here to dig it.`;
  }
}
