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
  - **A touch screen** takes its zoom from the screen itself (`screen.width` and `screen.height`, and which way it is held from `screen.orientation`, falling back to iOS's older `window.orientation`: `touchScreen` in `src/touch.ts`, passed in by `src/main.ts`), not from the window, so Safari's toolbars or the on-screen keyboard showing and hiding never change it, and a keyboard that leaves the window wider than tall does not count as turning the phone. The window only decides how much of the map the view holds.
  - It takes the zoom it has upright, worked out from the screen's long side as the desktop rule would, so turning it keeps the same zoom and about the same area of the map. A tall phone held upright has the desktop rule's zoom, as before.
  - **A short screen held sideways** (a short side under 450 CSS pixels, `SHORT_SCREEN`: a phone, 344 to 430) instead zooms twice what its short side alone would give (`SHORT_TOUCH_ZOOM`), so people and text stay readable in so few rows, and never less than it has upright: a small phone (an iPhone SE, a 360-wide Android, a Galaxy Fold's outer screen) keeps its upright zoom of 3 when turned, where doubling its short side would give 2. The iPhone Duo's outer screen (466) is not short.
  - **A window that is only part of its screen** (narrower than three quarters of the screen's width as held, `PART_OF_SCREEN`: an iPad in Split View, a window on a touch laptop) is fitted as if it were the whole screen, and its zoom is kept low enough to show at least the least below (`MIN_TILES`). The toolbars and the keyboard only shorten the window, so they never trigger it.
  - **A tablet turned sideways** keeps the zoom it has upright, as the Duo does (an iPad 5, an iPad Pro 5). Before this rule it doubled, as a phone does (6 and 8), which showed less of the map across than the phone held sideways. Proposed: the design owner decides whether a tablet should zoom further sideways.
  - The picture refits on a resize, a turn of the phone (also when only the screen's orientation changes) or a fold (`src/main.ts`), and the title scene uses the same fit ([title scene](title-scene.md)).
- **Inputs and actions used:** the window's size, whether it is a touch screen (`isTouch`, a coarse pointer) and, on a touch screen, the screen's size and which way it is held.
- **Data needed:** `TARGET_HEIGHT`, `SHORT_TOUCH_ZOOM`, `SHORT_SCREEN`, `PART_OF_SCREEN` and `MIN_TILES` in `src/fit.ts`.
- **Edge cases:** the iPhone Duo's screens are close to square (about 1.45 to 1). Its CSS sizes, about 466 x 678 (outer) and 626 x 890 (inner), are worked out from Apple's specifications at a device pixel ratio of 3 and are still to be confirmed on a device or the Simulator.
- **Definition of done:** `test/fit.test.mjs` checks each Duo layout, a short phone held sideways (844 x 390, zoom and view unchanged, with or without the toolbars), the Duo's outer screen with and without the toolbars, a tall phone upright (and with the keyboard up, on iOS and Android), small phones either way, a tablet either way, a window that is only part of its screen and desktop sizes; `test/title.test.mjs` checks the title scene in the same windows.
- **Out of scope:** the layout of the touch controls, the HUD and the sheets on these screens (their own stories).

## What each window shows

In game pixels (a tile is 16). A touch screen's window here is its whole screen (a home-screen web app); Safari's toolbars make the view shorter but leave the zoom.

| Window (CSS px) | Zoom | View | Tiles |
|---|---|---|---|
| Duo outer, upright, 466 x 678 | 3 | 156 x 226 | 9.8 x 14.1 |
| Duo outer, sideways, 678 x 466 | 3 | 226 x 156 | 14.1 x 9.8 |
| Duo inner, upright, 626 x 890 | 3 | 209 x 297 | 13.1 x 18.6 |
| Duo inner, sideways, 890 x 626 | 3 | 297 x 209 | 18.6 x 13.1 |
| iPhone, sideways, 844 x 390 | 4 | 211 x 98 | 13.2 x 6.1 |
| iPhone, upright, 390 x 844 | 3 | 130 x 282 | 8.1 x 17.6 |
| iPhone SE, upright / sideways, 375 x 667 (sideways was 2) | 3 | 125 x 223 / 223 x 125 | 7.8 x 13.9 |
| Android, upright / sideways, 360 x 800 (sideways was 2) | 3 | 120 x 267 / 267 x 120 | 7.5 x 16.7 |
| Galaxy Fold outer, upright / sideways, 344 x 882 (sideways was 2) | 3 | 115 x 294 / 294 x 115 | 7.2 x 18.4 |
| iPad, upright, 820 x 1180 | 5 | 164 x 236 | 10.3 x 14.8 |
| iPad, sideways, 1180 x 820 (was 6, 197 x 137) | 5 | 236 x 164 | 14.8 x 10.3 |
| iPad Pro, upright, 1024 x 1366 | 5 | 205 x 274 | 12.8 x 17.1 |
| iPad Pro, sideways, 1366 x 1024 (was 8, 171 x 128) | 5 | 274 x 205 | 17.1 x 12.8 |
| iPad Split View, 320 x 1180 of 820 x 1180 (was 5, 64 x 236) | 3 | 107 x 394 | 6.7 x 24.6 |
| Touch laptop, an 800 x 600 window on 1920 x 1080 (was 4, 200 x 150) | 3 | 267 x 200 | 16.7 x 12.5 |
| Desktop, 1440 x 900 | 4 | 360 x 225 | 22.5 x 14.1 |

## Proposal: the least a screen shows (awaiting the design owner)

> Proposed, not agreed. The design owner decides the figure; until then the tests hold it.

Every screen shows at least **6 tiles along its short side and 13 along its long side** (`MIN_TILES`). That is what a phone held sideways (844 x 390) has always shown, the smallest view the game has been played in; every Duo layout shows more (at least about 10 by 14 tiles). A window that is only part of its screen is held to it; a whole screen meets it by the rules above.

## Assets and engine actions needed

- **Engine candidate:** a screen-based touch fit (the zoom from the screen's size and orientation, kept when it turns and while toolbars come and go, with a doubled zoom for a short screen held sideways) is something another game could use, next to the engine's `fitWindow`. It stays in `src/fit.ts` for now because pixel-kit cannot be released for this change; move it into `@ragtechdev/pixel-engine` with the next kit release, keeping only this game's numbers here ([asset and engine checklist](../assets/asset-engine-checklist.md)).

## Build status
- [x] A desktop takes the engine's zoom for its height
- [x] A touch screen's zoom is read from the screen, and kept when turned (the Duo's screens, a tablet)
- [x] A short screen held sideways doubles the zoom (a phone), never below its upright zoom
- [x] A window that is only part of its screen is fitted to itself, keeping the least
- [ ] The design owner agrees a tablet turned keeps its upright zoom
- [ ] The design owner agrees the minimum of tiles
- [ ] The Duo's sizes confirmed on a device or the Simulator
