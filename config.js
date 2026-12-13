// Everything you might want to tune lives here.
const MAP = {
  cols: 24,
  rows: 16,
  patches: [
    { ore: "ironOre", x: 2, y: 2, w: 3, h: 4 },
    { ore: "copperOre", x: 2, y: 10, w: 3, h: 4 },
  ],
};

// Directions are indexes into DIRS: 0 east, 1 south, 2 west, 3 north.
const DIRS = [
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
  { x: 0, y: -1 },
];

const ORE_COLORS = {
  ironOre: "#3d4a57",
  copperOre: "#5c3d2a",
};

// Simulation steps per second, and how many tiles a belt moves an item per second.
const TICK_RATE = 60;
const BELT_SPEED = 2;

const START_MONEY = 300;

// How many of each ingredient a machine will hold while it works.
const INPUT_LIMIT = 2;

// What the market pays. Each kind of ore tile is also the item a miner digs out of it.
const ITEMS = {
  ironOre: { name: "Iron ore", price: 1, color: "#9db4cc", shape: "circle" },
  copperOre: { name: "Copper ore", price: 1, color: "#e08a4c", shape: "circle" },
  ironPlate: { name: "Iron plate", price: 3, color: "#dfe8f2", shape: "square" },
  copperPlate: { name: "Copper plate", price: 3, color: "#ffb26b", shape: "square" },
  circuit: { name: "Circuit", price: 12, color: "#5ee07a", shape: "diamond" },
};

// The order here is the order of the toolbar and of the number keys.
// `time` is in seconds. A machine with `recipes` turns what's `in` into what's `out`.
// `about` is what players are told; `{time}` in it is replaced by `time`.
const BUILDINGS = {
  belt: {
    name: "Belt",
    cost: 2,
    color: "#4a4a4a",
    about: "Carries items one way, in the direction of its arrow. Drag to lay a line.",
  },
  miner: {
    name: "Miner",
    cost: 50,
    color: "#c9a227",
    label: "M",
    time: 2,
    about: "Goes on ore and digs 1 ore every {time} seconds. The white arrow is where ore comes out.",
  },
  furnace: {
    name: "Furnace",
    cost: 80,
    color: "#c8553d",
    label: "F",
    time: 2,
    about: "Turns 1 ore into 1 plate in {time} seconds. The white arrow is where plates come out.",
    recipes: [
      { in: { ironOre: 1 }, out: "ironPlate" },
      { in: { copperOre: 1 }, out: "copperPlate" },
    ],
  },
  assembler: {
    name: "Assembler",
    cost: 150,
    color: "#5b7fd1",
    label: "A",
    time: 2,
    about: "Turns 1 iron plate and 1 copper plate into 1 circuit in {time} seconds. Give each plate its own belt.",
    recipes: [{ in: { ironPlate: 1, copperPlate: 1 }, out: "circuit" }],
  },
  market: {
    name: "Market",
    cost: 0,
    color: "#4f9d69",
    label: "$",
    about: "Sells whatever arrives, from any side.",
  },
};
