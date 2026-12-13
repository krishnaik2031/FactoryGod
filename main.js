const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const SQUARE_SIZE = 100;

function draw() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const scale = window.devicePixelRatio || 1;

  // Match the backing store to the screen's pixel density so edges stay sharp.
  canvas.width = width * scale;
  canvas.height = height * scale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  // Placeholder until there is a real factory to draw.
  ctx.fillStyle = "red";
  ctx.fillRect((width - SQUARE_SIZE) / 2, (height - SQUARE_SIZE) / 2, SQUARE_SIZE, SQUARE_SIZE);
}

window.addEventListener("resize", draw);
draw();
