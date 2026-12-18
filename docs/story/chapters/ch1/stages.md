# Stages: which stage covers which arc

A stage is a ready-made saved game for one moment of the story, so a writer or designer can open the arc they are working on without replaying the day. Open one in the dev server (`pnpm dev`) with `?stage=<name>`, for example `http://localhost:5173/?stage=fig-lane`. Stages work in dev only.

Stages are made by `scripts/make-stages.mjs` and kept in `dev/stages/<name>.json`. After changing the story or what a save holds, run `pnpm stages` to make them again; `test/saves.test.mjs` fails when one is stale. `pnpm docs:check` fails when a stage in `dev/stages/` is missing from the list below.

## The stages

The list is in the same order as the stages in `scripts/make-stages.mjs`, so a stage added there without an entry here shows up when the two are compared. Add the new row at the same place in both.

| Stage | Open with | Where it starts | Covers |
|---|---|---|---|
| `fig-lane` | `?stage=fig-lane` | Nour has just arrived in Fig Lane, with the map and the favours behind her and the pencil back with Amal | [Fig Lane: finding the house](scenes/d1-fig-lane.md), [Q-clear-rubble](quests/Q-clear-rubble.md), [the book](scenes/d1-book.md), [Salma and the keyboard](scenes/d1-salma.md), [her old laptop](scenes/d1-laptop.md), [Q-laptop](quests/Q-laptop.md) |

Steps before Fig Lane (the tent, Tent City, the map) and after it (the give-out, supper, Mazen's dusk event, the light going) have no stage yet. Play them from a new game (`?new`).

The debug panel is not built yet; it will be mentioned here when it is.
