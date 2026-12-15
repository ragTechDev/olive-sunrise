---
name: kit-first
description: Use before writing any new drawing, shape, tile, object, effect, movement or other mechanism in Olive Sunrise. Decides whether it belongs in pixel-kit (reusable by another game) or stays in this game, and if it belongs in the kit, builds it there first and uses it here. Triggers on things like a new water shape, a shoreline, a brush or edge effect, a tile or object, an animation, a camera or movement feature, or "can another game use this".
---

# Kit first

Olive Sunrise is built on pixel-kit (`../pixel-kit`: `@ragtechdev/pixel-sprites` for art and shapes, `@ragtechdev/pixel-engine` for the runtime). Anything another game could reuse belongs there, not here. Do this check **without being asked**, every time something new is drawn or built.

## 1. Ask the one question

Would a different game want it? Examples:

| Goes in the kit | Stays in this game |
|---|---|
| A way to draw a stream, pond, shoreline, road, fence line or any shape (`waterway`, `paintShore`) | Where this map's coast, stream and bridge are; its names and routes |
| A tile, object, icon, avatar part, building option | A level, a story, dialogue, rules, saves, art only this game uses |
| A loop, input, camera, walking, dialogue, clock or scene feature | What the neighbours say, the order the story unlocks |

A generic function with game numbers passed in (centre line, width, pool, dry stretch) is kit work; the numbers are game work. When in doubt, ask the user one question.

## 2. If it is kit work, build it in the kit first

1. Work in `../pixel-kit` (ask the user to give you access to it if it is not visible; in Claude Code that is `claude --add-dir ../pixel-kit`). Read that repo's `CLAUDE.md` and the package's own `CLAUDE.md` (`packages/pixel-sprites/CLAUDE.md` or `packages/pixel-engine/CLAUDE.md`) first.
2. Put it in the right package, export it from `src/index.ts`, and add a test, a `CHANGELOG.md` "Unreleased" entry and a README line. Constrained customisation only; no new dependency without checking its size and licence.
3. Run that package's `pnpm typecheck` and `pnpm test` (the root `pnpm test` too when an export is added: the studio checks the docs).
4. Commit it there, on its own branch (one logical change per commit, `type(scope): subject`).
5. Do **not** release unless the user asks. The game uses the local build through the `overrides` block in `pnpm-workspace.yaml` (uncommented only while working, never committed; see AGENTS.md "Working on the kit and the game together").
6. Then use it here and delete any copy of the logic from this repo. Keep only the game's own numbers.

## 3. Say what you did

In the reply, name what went to the kit (file, commit) and what stayed here and why, and remind the user the kit change is unreleased until they say so.

## Not for

Story, characters, places, dialogue, Almanac and anything in `docs/` canon: those stay here and follow the rules in AGENTS.md.
