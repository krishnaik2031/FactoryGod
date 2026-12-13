// The "How to play" panel. Its lists are built from config.js, so they match the game.

function setupHelp(dialog, openButton, ui) {
  // A list entry with a small picture, drawn the same way as on the map.
  function addEntry(list, text, paint) {
    const size = 32;
    const scale = window.devicePixelRatio || 1;
    const picture = document.createElement("canvas");
    picture.width = picture.height = size * scale;
    const ctx = picture.getContext("2d");
    ctx.scale(scale, scale);
    paint(ctx, size);

    const entry = document.createElement("li");
    const words = document.createElement("span");
    words.textContent = text;
    entry.append(picture, words);
    list.append(entry);
  }

  for (const type of Object.keys(BUILDINGS)) {
    addEntry(dialog.querySelector("#help-buildings"), describe(type), (ctx, size) =>
      drawBuilding(ctx, { type, dir: 0, timer: 0 }, 0, 0, size),
    );
  }
  for (const [type, { name, price }] of Object.entries(ITEMS)) {
    addEntry(dialog.querySelector("#help-items"), `${name}: sells for $${price}`, (ctx, size) =>
      drawItem(ctx, type, size / 2, size / 2, size * 1.6),
    );
  }

  function open() {
    if (dialog.open) return;
    ui.hover = null;
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  openButton.addEventListener("click", open);
  window.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "?" || event.key.toLowerCase() === "h") open();
  });
  open();
}
