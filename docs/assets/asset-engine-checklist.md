# Asset and Engine Checklist

## Assets (pixel-sprites masks and palettes)
Added to pixel-kit (pixel-sprites 0.16): objects `solar_panel`, `solar_panel_hub`, `battery`, `rain_barrel`, `solar_still`, `brick_stack`, `market_table`, `kettle`, `wall_shelf`, `workbench`, `box`, `olive_stump`, `book`, `keyboard`, `laptop`, `laptop_off`, `desk_laptop`; icons `rubble`, `brick`, `water_drop`, `sapling`, `sun`, `rain`, `almanac`, `quest_marker`, `battery`, `part_slot`. Tiles, the tent, the olive tree stages and avatars already existed. The rows below are the original list; the UI rows and the avatar looks for these characters are still the game's.

| Item | Type | Status |
|---|---|---|
| Sand, rubble, ruined wall, garden, sea edge, path | Tile | todo |
| Tent, panel (small and hub), battery, desk and laptop, rain barrel, solar still, brick stack, market table | Object | todo |
| Olive tree: stump, sapling, young tree | Object | todo |
| Protagonist, brick maker, student, farmer, neighbour | Avatar | todo |
| Rubble, brick, coin, water, sapling, battery, sun, rain, almanac | Icon | todo |
| Dialogue frame, inventory strip, quest line, almanac panel, gig panel | UI | todo |

## Engine (confirmed in the repo): fixed-step loop, input, camera, tile movement with collision, scenes

## Engine/game layer (verify against the engine README)
| Function | Home | Status |
|---|---|---|
| Runtime tile swap | `editMap` in pixel-sprites 0.16 | done |
| Interact action | Engine: the `a` action and `neighbor` (already there) | done |
| Inventory | Game | todo |
| Dialogue with choices | Engine: `createDialogue` (0.4); the frame and words are the game's | todo |
| Day clock and weather | Engine: `createClock` (0.4); weather is a game table | todo |
| Power budget | Game | todo |
| Object placement | `editMap` in pixel-sprites 0.16 | done |
| NPC records and simple behaviour | Game | todo |
| Growth timers | Game | todo |
| Gig puzzle panel | Game | todo |
| Almanac panel | Game | todo |
| Save/load | Game | optional |
| Salvage drop table on rubble tiles (small chance of a part) | Game | todo |
| Parts inventory with named items | Game | todo |
| Workbench slot-assembly screen | Game | todo |
| Quest chain: rubble -> book -> parts -> assemble -> first gig | Game | todo |
| People strolling and running in an area | Engine: `createWanderer` (the game gives the random function and what each can stand on) | done |
| Walking between points | Engine: `stepToward` | done |
| Fade between places | Engine: `createTransition` | done |
| An item handed from one person to another | Engine: `createToss` | done |
| Window fit (whole-number zoom, view that fills it) | Engine: `fitWindow` | done |
| Touch fit (the zoom from the screen's size and orientation, kept when it turns; doubled for a short screen held sideways; a part-screen window fitted to itself) | Engine: `fitTouchScreen`, next to `fitWindow`, on the kit branch `feat/touch-fit` (unreleased); the game keeps a copy in `src/fit.ts` until the release ([window fit](../systems/window-fit.md)) | in the kit, unreleased |
| Avatar on a map tile (feet, emote shift, rest point), hand point, portrait crop, trimmed picture, object at hand size | pixel-sprites: `placeAvatar`, `avatarHandPoint`, `avatarPortrait`, `trimRaster`, `buildHeldObject` | done |
| Hands not seen from behind when carrying | pixel-sprites: `carry`, `reach` and `work` from the back | done |
| Laundry on the line (overhead objects), tent doorway (two door cells for an even tent) | Kit (pixel-sprites, in the next release) | done |
| Touch pad (`attachCross`, `attachHoldButton`), tent interior walls (`buildTentWalls`), olive leaf (`buildLeaf`), handshake picture (`buildHandshake`), flickering fires (`flameAt`), `stampRasters` | Kit (engine `/dom` and pixel-sprites, in the next release) | done |
| Olive sprig on the paper (SVG, seeded) | Game: it is page chrome in this game's look, not pixel art | stays |
| Kettle carried from Huda to Nour to Yousef | Game: it is handed over by `createToss`, not picked up, so `createCarry` (bend, lift, show) does not fit | stays |
