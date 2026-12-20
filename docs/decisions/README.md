# Decisions

The story and world decisions that are settled, one line each. Add a line whenever a proposal is accepted or rejected, so the same idea does not come back. Newest first.

| Date | Decision | Accepted / rejected | Why | Link |
|---|---|---|---|---|
| 2026-12-20 | Collect-and-build gameplay, after Littlewood: typed materials go to stockpiles on the map (no pocket cap), and fixed lots owned by neighbours are built in stages; no free placement of buildings | accepted | Keeps clearing unblocked and realistic (a beam is not pocketed) and keeps the street's own memory and community in the building (pillar 2) | [S-building](../systems/building.md) |
| 2026-12-19 | English and Arabic through the game's own small i18n module (`Intl` for plurals and numbers), not a library; a file per language beside each English words file, ids from the file's path and export | accepted | 0.45 kB gzipped against 0.8 to 16.4 kB for rosetta, typesafe-i18n, polyglot and i18next, with typed ids and an English fallback, and each person's words stay in their folder | [S-language](../systems/language.md) |
| 2026-12-16 | Chapter 1 is shaped as part of the full game, not as a time-boxed five-day demo | accepted | The design is being written for the whole game, chapter by chapter | [CH1](../story/chapters/ch1/README.md) |
| 2026-12-16 | The first approach to each neighbour in Chapter 1 plays a short backstory scene, in sequence (Huda, Yousef, Sami, Mazen, Amal) | accepted | Each person's past arrives as a scene, and the order carries the favour chain | [CH1-ARC-first-meetings](../story/chapters/ch1/first-meetings.md) |
| 2026-12-16 | Fig Lane becomes a large map (about 60 x 40) with many piles to clear; clearing, trade and two wishlists (laptop first, then the house) are the player's reason to earn | accepted | A sustainable way to earn and a visible goal to spend on | [S-rubble](../systems/rubble.md) |
