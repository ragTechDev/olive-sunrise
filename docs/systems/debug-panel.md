---
id: S-debug-panel
type: system
status: built
code: src/debug/
---

# System: Debug panel (dev only)

- **Where:** `src/debug/` (`rules.ts` the checked edits, `view.ts` what the panel shows, `DebugPanel.ts` and `DebugPanel.css` the page). Built only under `pnpm dev`.
- **Player-facing goal (one sentence):** None: it is a tool so a writer or designer can reach and adjust a story state with clicks, without editing the URL or typing `oliveSave` calls.
- **Pillars served:** none in play. It never ships, so it cannot break pillar 5 for a player.
- **Rules:**
  - It is closed on opening. The backtick key or a small "dev" button opens it; the backtick, Esc or the × in its top bar close it (Esc shuts it without opening the settings). It is docked on the right in a dark monospace look of its own, like a browser's dev tools, not the game's paper, with tabs: Stage, Story, Things, People, Body (←/→ move between them). Its colours and font are the `dev*` and `fontMono` entries of `src/theme.ts`.
  - The Stage tab has two dropdowns, Chapter and Stage (the stages of that chapter, from `dev/stages/<chapter>/`, in story order: the order of the rows in that chapter's `stages.md`, stages in the same row alphabetically, and any stage the table does not name last, alphabetically), and loads the pair as `?stage=<chapter>/<name>` does.
  - The People tab lists everyone in the game, sorted by name, with a search box (it matches the shown name or the id). Each row sets that person's hearts (0 to 5) and whether their number is in her phone.
  - It edits the game by taking a save (`world.save()`), changing it, and loading it back (`world.load()`), so the HUD, the scene and the next dialogue follow at once. This needs a quiet moment (never mid-sentence or mid-fade); at any other moment it says to try again and changes nothing.
  - It sets: the story phase, the errand step, whether she holds the map, the hour (up to dark), items (into the pockets' five places) and cash, every neighbour's hearts (People tab), stamina in percent, the phone (whose, charge, coins) and which contacts are in it.
  - It refuses a request the story does not allow, with a message, and leaves the state as it was: a phase that does not exist, the tent opening, the errand step once the errand is over, a number out of range, more items than the pockets hold, a person who does not exist.
  - It shows stamina, phone, errand step, map and contacts as they are now, and updates when a stage loads.
- **Inputs and actions used:** the backtick key (opens and closes it, also from inside it), Esc (closes it before the game hears it), ←/→, Home and End on the tab row; mouse or touch on its own controls.
- **Data needed:** the save text of `src/world/save.ts` (no change to `SAVE_VERSION`), `dev/stages/`, the people in `src/npcs/`, the items in `src/systems/trade/text.ts`.
- **Edge cases:** in the tent opening nothing can be kept, so the panel says so and offers only the stages. A stage that is stale is for `pnpm stages` to fix, not the panel.
- **Definition of done:** every control changes the HUD or scene at once; a refused edit changes nothing; the production build has no panel code (`test/debug-panel.test.mjs`).
- **Out of scope:** new stages, a change to the save format, debug controls in the production build.

## Assets and engine actions needed
None.
