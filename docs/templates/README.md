# Templates

One template per kind of item. Copy it, rename it, fill in the header (`id`, `status`) and the body.

| Template | Becomes | Goes in |
|---|---|---|
| `character.md` | a person | `docs/characters/` |
| `place.md` | a place | `docs/world/places/` |
| `chapter.md` | a chapter | `docs/story/chapters/chN/README.md` |
| `arc.md` | a chain of quests with a closing milestone | `docs/story/chapters/chN/` |
| `event.md` | a scene fired by conditions | `docs/story/chapters/chN/events/` |
| `scheduled.md` | something the clock or weather triggers | `docs/story/chapters/chN/scheduled/` |
| `day.md` | the pacing of one day, when a day is worth describing | `docs/story/chapters/chN/days/` |
| `scene.md` | a scripted scene | `docs/story/chapters/chN/scenes/` |
| `dialogue-set.md` | what someone says when spoken to, by conditions | `docs/story/chapters/chN/` |
| `quest.md` | a quest | `docs/story/chapters/chN/quests/` |
| `system.md` | a game system | `docs/systems/` |
| `asset-request.md` | art or engine needs | `docs/assets/requests/` |
| `almanac-entry.md` | a notebook page | `docs/almanac/` |
| `../ideas/_template.md` | an idea, before it is canon | `docs/ideas/` |

## The header

Every item starts with:

```
---
id: C-huda
type: character
status: idea
---
```

- `id` is unique across the docs. Prefixes: `C-` character, `P-` place, `CH1` chapter, `CH1-ARC-name` arc, `E-` event, `SCH-` scheduled, `CH1-D2` day, `CH1-D2-S03` scene, `CH1-D2-T01` dialogue set, `Q-` quest, `S-` system, `A1` Almanac entry, `AR-` asset request, `I-` idea.
- `status` is one of `idea`, `candidate`, `approved`, `specced`, `built`, `shipped`, `cut`. Never delete a cut item; change its status.
- `code` (optional, required once `built` or `shipped`): a comma-separated list of repo paths that build the item, such as `code: src/systems/stamina/`. `pnpm docs:check` fails if a path does not exist. A person is found by folder instead (`src/npcs/<name>/`).
- `## Build status` (optional): a checklist in the item's own file, one line per rule or beat, `- [x]` built and `- [ ]` to do. An item part-built is `specced` with a `code:`; `built` means every line is done. `pnpm docs:index` counts the lines and lists unfinished items under "To build".
- `pnpm docs:check` checks ids, statuses and links. `pnpm docs:index` rewrites the index in `docs/README.md`.
