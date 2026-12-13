# FactoryGod

A small factory game: mine ore, smelt it into plates, assemble plates into circuits, and sell.

## Running

Open `index.html` in a browser. There is nothing to install or build.

## Playing

You start with $300. The dark blue patch is iron ore and the brown-orange patch is copper ore. Put a miner on a patch of ore, run a belt to a furnace, and run another from the furnace to a market.

| Key | Building  | Cost | What it does |
|-----|-----------|------|--------------|
| 1   | Belt      | $2   | Carries items one way |
| 2   | Miner     | $50  | Goes on ore, digs 1 ore every 2 seconds |
| 3   | Furnace   | $80  | Turns 1 ore into 1 plate in 2 seconds |
| 4   | Assembler | $150 | Turns 1 iron plate and 1 copper plate into 1 circuit in 2 seconds |
| 5   | Market    | free | Sells whatever arrives |

Ore sells for $1, a plate for $3 and a circuit for $12.

- **Build:** click, or drag to lay belts.
- **Delete:** right-click or right-drag. You get the full cost back, but any items inside are lost.
- **Help:** press H or click **?** to see what every building does. The panel also opens when the page loads.
- **Rotate:** press R. Over a building it turns that building; otherwise it turns the next one you place.

The white arrow on a machine shows where its items come out. Items can go in from any other side.

Feed an assembler with a separate belt for each kind of plate. If both share one belt, it can jam.

The game does not save yet, so reloading the page starts over.

## Code

| File | What's in it |
|------|--------------|
| `config.js` | Map, costs, prices, speeds and recipes |
| `sim.js`    | The factory's rules, with no page code |
| `render.js` | Drawing |
| `input.js`  | Mouse, keyboard and toolbar |
| `help.js`   | The "How to play" panel |
| `main.js`   | Startup and the game loop |

## License

[MIT](LICENSE)
