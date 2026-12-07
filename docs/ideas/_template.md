---
id: I-000
type: idea
status: idea
kind: mission
day: any
added: ""
---

# [Idea title]

> Copy to `docs/ideas/I-<number>-<short-name>.md`; use the next free number. `kind` is one of: mission, story beat, character, place, moment, mechanic, almanac. Rough is fine; leave fields as `?`.

## The idea
Two to five sentences. What happens, who is in it, what the player sees change.

## Why it is good for this game
Which pillar it serves (see `docs/vision/pillars.md`), and what feeling it gives.

## What it needs
People, places, objects, mechanics, art or Almanac entries it would depend on.

## Assets and engine actions needed
Check `docs/assets/asset-engine-checklist.md` and the [pixel-kit guides](https://ragtechdev.github.io/pixel-kit/#/docs/start) first. If unsure what exists, write what you imagine and leave the rest to the code side.

- **Art (pixel-sprites):** tiles, objects, icons or avatar looks. Name each and mark it *exists in the kit*, *new for the kit* or *game-only*.
- **Engine actions (pixel-engine):** movement, interaction, dialogue, camera, a fade, an item handed over. Name each and mark it *exists* or *new*.
- **Game code:** rules, tables or screens only this game would have (inventory, power budget, a panel).
- **Anything that should live in pixel-kit instead of here:** if another game could reuse it, say so.

## Sources or inspiration
Public links or general references only. This repo is public: no real people, homes or private experiences, and nothing that could identify them. Change and combine details first.

## Decision
Filled in once it is discussed: accepted, rejected or parked, with a one-line reason. Then add the line to `docs/decisions/README.md` and, if accepted, write it up with a template in `docs/templates/` and set `status: approved`.
