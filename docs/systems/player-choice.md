---
id: S-player-choice
type: system
status: specced
code: src/player/
---

# System: Player choice (Nour's look, her name and the camp's name)

- **Owner:** design owner (looks), story owner (names and defaults).
- **Player-facing goal (one sentence):** before the opening, the player chooses Nour's look from fixed options, her name and the tent city's name, and the story uses them from then on.
- **Pillars served:** 3 (she stays a woman who grew up on this street, in modest everyday clothes; only the look and the names change); 5 (nothing can go wrong: every field has a default).
- **Rules:**
  - A look is an `AvatarConfig`, and only the fixed options in `src/player/` are allowed: for each part of the look, a short list of values. Today the list holds only today's Nour, so the default look is exactly her.
  - A name is plain text: 1 to 16 letters (Latin or Arabic script), with spaces, apostrophes and hyphens between them. Nothing else is accepted, so a name can hold no token (`{player}`) or markup.
  - The defaults are "Nour" and "Tent City" (in the language in use). A choice left at its default is not stored, so the default follows the language.
  - The choice is kept in the save beside the story (`player`). A save without one, from before this, or with a part that is missing or not allowed, gets the default for that part and still loads.
  - Only the plain address opens on the title scene. `?new`, `?slot=name` and `?stage=...` (dev) skip it and start as they always have (`src/start.ts`), so stages, tests and shared links keep working.
  - Choices are made once, before the opening; they cannot change after the game has started.
- **Inputs and actions used:** the customization screen (still to design: #51).
- **Data needed:** `PlayerChoice` (`look`, `name`, `camp`) in `src/player/`; the rules in `src/player/rules.ts`, the numbers in `src/player/tuning.ts`.
- **Edge cases:** a hand-edited save with a typed colour or a long name is cleaned to the defaults, not refused.
- **Definition of done:** the choice survives a reload, an old save opens with the defaults, and a bad one does not crash.
- **Out of scope:** the screens that set the values; customizing neighbours; changing the choice after the start.

## Build status
- [x] The choice is kept in the save, with defaults for old saves and bad parts
- [x] `{camp}` in the words: dialogue, the quest line and the map's label (`fill` in `src/story/tokens.ts`)
- [x] Links that say how to start skip the title scene (`startFrom`)
- [x] The title scene, with New game and Continue ([title scene](title-scene.md))
- [ ] The customization screen
