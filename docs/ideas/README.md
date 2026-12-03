# Ideas

A pool of ideas for missions, story beats, characters, places and Almanac entries that we can draw on when we craft the story. Nothing here is canon: an idea becomes part of the game only when the story owner approves it.

## How to add one

1. Copy `_template.md` to `I-<number>-<short-name>.md` and fill it in. Rough is fine.
2. Open a PR, or send it however is easiest and someone will add it. Ideas are cheap: add freely.
3. The index in `docs/README.md` updates itself (`pnpm docs:index`).

## Rules

- **This repo is public.** Do not write real people, homes or private experiences here, or anything that could identify them. Change and combine details first. Keep raw personal memories somewhere private of your own.
- `status`: `idea` (written down), `candidate` (worth building on), `approved` (the story owner accepted it), `cut` (kept for reference, not used). Never delete a cut idea.
- To use an idea: the story owner sets it to `approved` and adds a line to `docs/decisions/README.md`. It is then written up with a template in `docs/templates/` as a character, place, scene, quest, system or Almanac entry, and the idea file links to the result. Approved Almanac entries move to `docs/almanac/`.
- Check the pillars (`docs/vision/pillars.md`) before moving anything past `idea`.
