# Spider-Man: New York Ultimate — Prototype 0.1

This is the first playable foundation, not a finished AAA open-world game. It includes a modular Three.js/Vite project, the five supplied model files, a generated city blockout, character loading/animation selection, raycast web attachment, momentum-preserving rope constraint, basic combat input, mobile touch controls, and local save scaffolding.

## Requirements
- Node.js 20+
- npm 10+
- Modern desktop/mobile browser with WebGL2

## Run
```bash
npm install
npm run dev
```
Open the local URL printed by Vite. For Android testing, use the same Wi-Fi and open the Vite network URL on the phone.

## Controls
- WASD: move
- Space: jump
- Shift: sprint
- Mouse: camera (click game to capture pointer)
- Right mouse or E: attach/release web
- F: web zip
- Left mouse: attack
- C: toggle closer camera
- Mobile: left joystick + right action buttons

## Supplied assets
All five uploaded models are copied to `public/assets/models/`.
- Brand New Day is the initial playable model; it has a skeleton and 20 embedded clips.
- Friendly Neighborhood has no skin/skeleton or animations in the supplied GLB; it currently loads as a static model.
- Miles has skins but no embedded animation clips; treated as a separate character.
- Eaves Brooks has a skin but no embedded animation clips.
- Far From Home is supplied as USDZ and is not loaded by the browser prototype yet.

The current loader uses the embedded Brand New Day clips where available. It does not claim to have completed animation retargeting or automatic rigging for other models.

## Architecture
- `src/game.js`: game lifecycle, input, camera and update loop
- `src/character/`: player, swinging and combat
- `src/world/`: procedural city blockout
- `src/ui/`: menu and touch controls
- `src/systems/`: local progression
- `backend-python/`, `backend-php/`, `database/`: optional service scaffolding

## Current prototype limitations
The generated city is a blockout, not a geographically accurate Manhattan/Brooklyn reconstruction. Swinging uses a raycast-selected building point and a rope-length constraint integrated with the player's momentum; it is a playable first pass, not a full rope solver. Traffic, pedestrians, story chapters, enemy AI, missions, boss fights, account services and cloud saves are not implemented yet. Add them incrementally and test each system on target devices.

## Build
```bash
npm run build
```


## Startup fix (0.1.1)
The previous build left the `#loading` overlay visible even after the game initialized successfully. This update hides it only after physics, city generation, and the Spider-Man model have loaded. Initialization failures are shown on-screen, and tapping the loading panel retries startup.
