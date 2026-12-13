// The factory itself: what is on the map and the rules for changing it.
// Nothing in here touches the page, so it can run without a browser.

function createState() {
  const ore = new Array(MAP.cols * MAP.rows).fill(null);
  for (const patch of MAP.patches) {
    for (let y = patch.y; y < patch.y + patch.h; y++) {
      for (let x = patch.x; x < patch.x + patch.w; x++) {
        ore[y * MAP.cols + x] = patch.ore;
      }
    }
  }
  return { ore, grid: new Array(MAP.cols * MAP.rows).fill(null), money: START_MONEY };
}

function inMap(x, y) {
  return x >= 0 && y >= 0 && x < MAP.cols && y < MAP.rows;
}

function oreAt(state, x, y) {
  return inMap(x, y) ? state.ore[y * MAP.cols + x] : null;
}

function buildingAt(state, x, y) {
  return inMap(x, y) ? state.grid[y * MAP.cols + x] : null;
}

// Why this can't be built here, or null if it can.
function placementProblem(state, type, x, y) {
  if (!inMap(x, y)) return "Outside the map";
  if (buildingAt(state, x, y)) return "Something is already there";
  if (type === "miner" && !oreAt(state, x, y)) return "Miners go on ore";
  if (state.money < BUILDINGS[type].cost) return "Not enough money";
  return null;
}

function place(state, type, x, y, dir) {
  if (placementProblem(state, type, x, y)) return false;
  const building = { type, dir };
  if (type === "belt") building.item = null;
  if (type === "miner") Object.assign(building, { timer: 0, wait: 0 });
  if (BUILDINGS[type].recipes) {
    Object.assign(building, { stock: {}, making: null, timer: 0, wait: 0, nextRecipe: 0 });
  }
  state.grid[y * MAP.cols + x] = building;
  state.money -= BUILDINGS[type].cost;
  return true;
}

function remove(state, x, y) {
  const building = buildingAt(state, x, y);
  if (!building) return false;
  state.money += BUILDINGS[building.type].cost; // full refund, so trying things is free
  state.grid[y * MAP.cols + x] = null;
  return true;
}

// Hand an item, travelling in direction `dir`, to a building. False if it won't take it.
function accept(state, target, item, dir) {
  if (!target) return false;
  if (target.type === "market") {
    state.money += ITEMS[item].price;
    return true;
  }
  // Nothing goes in through the side that things come out of.
  if (target.dir === (dir + 2) % 4) return false;

  if (target.type === "belt") {
    if (target.item) return false;
    target.item = { type: item, progress: 0, from: dir, wait: 0 };
    return true;
  }

  const recipes = BUILDINGS[target.type].recipes;
  if (!recipes || !recipes.some((recipe) => item in recipe.in)) return false;
  const held = target.stock[item] ?? 0;
  if (held >= INPUT_LIMIT) return false;
  target.stock[item] = held + 1;
  return true;
}

// If a machine has the ingredients for something, use them up and start on it.
function startCraft(machine) {
  const { recipes } = BUILDINGS[machine.type];
  // Start looking after the last recipe made, so one ingredient can't crowd out another.
  for (let i = 0; i < recipes.length; i++) {
    const index = (machine.nextRecipe + i) % recipes.length;
    const needs = Object.entries(recipes[index].in);
    if (!needs.every(([item, count]) => (machine.stock[item] ?? 0) >= count)) continue;
    for (const [item, count] of needs) machine.stock[item] -= count;
    Object.assign(machine, { making: recipes[index].out, timer: 0, nextRecipe: index + 1 });
    return;
  }
}

// Advance the factory by `dt` seconds.
function tick(state, dt) {
  // First everything works; whatever finishes queues up to move on.
  const ready = [];
  const queue = (building, x, y, item, wait) => ready.push({ building, x, y, item, wait });

  state.grid.forEach((building, i) => {
    if (!building) return;
    const x = i % MAP.cols;
    const y = Math.floor(i / MAP.cols);
    const info = BUILDINGS[building.type];

    if (building.type === "belt" && building.item) {
      const item = building.item;
      item.progress = Math.min(1, item.progress + dt * BELT_SPEED);
      if (item.progress === 1) queue(building, x, y, item.type, (item.wait += dt));
    } else if (building.type === "miner") {
      building.timer = Math.min(info.time, building.timer + dt);
      if (building.timer === info.time) {
        queue(building, x, y, oreAt(state, x, y), (building.wait += dt));
      }
    } else if (info.recipes) {
      if (!building.making) startCraft(building);
      if (!building.making) return;
      building.timer = Math.min(info.time, building.timer + dt);
      if (building.timer === info.time) {
        queue(building, x, y, building.making, (building.wait += dt));
      }
    }
  });

  // Then items move. Longest wait goes first, so merging lines take turns.
  ready.sort((a, b) => b.wait - a.wait);
  for (const { building, x, y, item } of ready) {
    const ahead = DIRS[building.dir];
    const target = buildingAt(state, x + ahead.x, y + ahead.y);
    if (!accept(state, target, item, building.dir)) continue;
    if (building.type === "belt") building.item = null;
    else {
      Object.assign(building, { timer: 0, wait: 0 });
      if (building.making) building.making = null;
    }
  }
}
