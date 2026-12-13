const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const state = createState();
const ui = { tool: "belt", dir: 0, hover: null };
let view = fitView(1, 1);

function resize() {
  const { width, height } = canvas.getBoundingClientRect();
  const scale = window.devicePixelRatio || 1;

  // Match the backing store to the screen's pixel density so edges stay sharp.
  canvas.width = width * scale;
  canvas.height = height * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  view = fitView(width, height);
}

// The factory runs in fixed steps, so its speed doesn't depend on the screen's.
const STEP = 1 / TICK_RATE;
let last = performance.now();
let owed = 0;

function frame(now) {
  // Cap the catch-up, so returning to a hidden tab doesn't freeze the page.
  owed += Math.min(0.25, (now - last) / 1000);
  last = now;
  while (owed >= STEP) {
    tick(state, STEP);
    owed -= STEP;
  }
  draw(ctx, state, view, ui);
  refresh();
  requestAnimationFrame(frame);
}

window.addEventListener("resize", resize);
const refresh = setupInput(canvas, document.getElementById("toolbar"), state, ui, () => view);
setupHelp(document.getElementById("help"), document.getElementById("help-button"), ui);
resize();
requestAnimationFrame(frame);
