# Infinite Vault

Infinite Vault is a standalone browser roguelite heist game. Open `index.html` in a browser and play. No server, install, or build step is required.

## Controls

- Move with `WASD` or arrow keys.
- Dash with `Space` or `Shift`.
- Use EMP with `E` when charge reaches 100 percent.
- Pause with `P` or `Esc`.

## Files

- `index.html` starts the game.
- `styles.css` handles the browser layout.
- `game.js` contains the game loop, procedural rooms, rule modifiers, collisions, save data, and audio fallback.
- `assets/asset-manifest.json` lists every generated asset, hitbox intent, transparency, and usage notes.
- `asset-chart.html` displays the generated asset library.

Local high score and first-time help state are saved in browser local storage.
