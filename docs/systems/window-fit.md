---
id: S-window-fit
type: system
status: specced
code: src/fit.ts, src/main.ts
---

# System: Window fit (the zoom and how much of the world shows)

- **Owner:** design owner (how many tiles a screen shows); code owner (the rule).
- **Player-facing goal (one sentence):** on any screen, held either way, the picture fills the window at a whole-number zoom and shows enough of the map to see where Nour is going, with people, tiles and words large enough to read.
- **Pillars served:** 5 (cozy rhythm: turning or folding the phone never takes the world away); 1 (every repair stays visible on the map, whatever the screen).
- **Rules:**
  - The zoom is a whole number, the same in every room, and the picture is rounded up so it covers the window: at most one zoomed pixel spills over an edge and is clipped, and no bare strip of page shows (`fit` in `src/fit.ts`, built on the engine's `fitWindow`).
  - **A desktop** (no touch screen) takes the engine's zoom for its height: about 256 game pixels, sixteen tiles, from top to bottom. A wider window shows more street.
  - **A touch screen** takes the zoom it would have held upright, worked out from its longer side, so turning it keeps the same zoom and about the same area of the map. A tall phone held upright has the desktop rule's zoom, as before.
  - **A short touch window** (under 450 CSS pixels tall, `SHORT_WINDOW`: a phone held sideways, 375 to 430 tall) instead zooms twice as far as a desktop would (`PHONE_LANDSCAPE_ZOOM`), so people and text stay readable in so few rows. The iPhone Duo's outer screen turned sideways (466 tall) is not short.
  - The picture refits on a resize, a turn of the phone or a fold (`src/main.ts`), and the title scene uses the same fit ([title scene](title-scene.md)).
- **Inputs and actions used:** the window's size and whether it is a touch screen (`isTouch`, a coarse pointer).
- **Data needed:** `TARGET_HEIGHT`, `PHONE_LANDSCAPE_ZOOM` and `SHORT_WINDOW` in `src/fit.ts`.
- **Edge cases:** the iPhone Duo's screens are close to square (about 1.45 to 1). Its CSS sizes, about 466 x 678 (outer) and 626 x 890 (inner), are worked out from Apple's specifications at a device pixel ratio of 3 and are still to be confirmed on a device or the Simulator.
- **Definition of done:** `test/fit.test.mjs` checks each Duo layout, a short phone held sideways (844 x 390, zoom and view unchanged), a tall phone upright and desktop sizes; `test/title.test.mjs` checks the title scene in the same windows.
- **Out of scope:** the layout of the touch controls, the HUD and the sheets on these screens (their own stories).

## What each window shows

In game pixels (a tile is 16).

| Window (CSS px) | Zoom | View | Tiles |
|---|---|---|---|
| Duo outer, upright, 466 x 678 | 3 | 156 x 226 | 9.8 x 14.1 |
| Duo outer, sideways, 678 x 466 | 3 | 226 x 156 | 14.1 x 9.8 |
| Duo inner, upright, 626 x 890 | 3 | 209 x 297 | 13.1 x 18.6 |
| Duo inner, sideways, 890 x 626 | 3 | 297 x 209 | 18.6 x 13.1 |
| iPhone, sideways, 844 x 390 | 4 | 211 x 98 | 13.2 x 6.1 |
| iPhone, upright, 390 x 844 | 3 | 130 x 282 | 8.1 x 17.6 |
| Desktop, 1440 x 900 | 4 | 360 x 225 | 22.5 x 14.1 |

## Proposal: the least a screen shows (awaiting the design owner)

> Proposed, not agreed. The design owner decides the figure; until then the tests hold it.

Every screen shows at least **6 tiles along its short side and 13 along its long side**. That is what a phone held sideways (844 x 390) has always shown, the smallest view the game has been played in; every Duo layout shows more (at least about 10 by 14 tiles).

## Build status
- [x] A desktop takes the engine's zoom for its height
- [x] A touch screen keeps its zoom when turned (the Duo's screens)
- [x] A short touch window doubles the zoom (a phone held sideways)
- [ ] The design owner agrees the minimum of tiles
- [ ] The Duo's sizes confirmed on a device or the Simulator
