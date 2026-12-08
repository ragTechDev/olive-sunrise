# Contributing to Olive Sunrise

Welcome. This is a small project, with room for more.

## How we work together

Anyone who contributes can change anything here, story and world included: the pillars and tone, characters, the narrative bible, the Almanac, each day's beats, the maps and the people, and the code. Talk it through in an issue or on the pull request, and keep the change small.

- **Story and world in code** live in their own folders so they can be edited alone: `src/npcs/` (one folder per person, with their words), `src/places/` (one folder per place), `src/systems/` (one folder per system) and `src/chapters/` (one folder per step of the story). They match `docs/characters/`, `docs/world/places/` and `docs/story/`.
- The pillars in `docs/vision/pillars.md` settle arguments. If something fails one, change or cut it.

## Where ideas start

Add them to `docs/ideas/` with its template: missions, beats, characters, places, Almanac entries. Nothing there is canon. This repo is public, so keep real people, homes and private experiences out: change and combine details first. When an idea is accepted, it is written up with a template in `docs/templates/` and goes into `docs/characters/`, `docs/world/`, `docs/story/` or `docs/almanac/`.

## How work moves

1. **Everything starts as an issue.** Use the forms (story scene, character, Almanac entry, feature, bug). Each says what "done" means. Assign yourself, or ask to be assigned.
2. **Work on a branch**, named `type/short-name` (`feat/day2-salma`, `docs/huda-character`).
3. **Open a pull request** early; a draft is fine. Fill in the checklist.
4. **Suggesting a story or world change?** Open a draft PR or an issue labelled `proposal`. Once it is discussed, mark it `accepted` or `rejected`, and put the decision on one line in `docs/decisions/README.md`. A prototype is only a way of showing the idea.
5. **Rolling back:** use the *Revert* button on the merged PR. Anyone can ask for this, and does not need a reason.

## Keeping it small

Short, self-contained issues and small PRs, merged often. Avoid long-lived branches: several short sessions of work are easier to merge than one long one. Plain Markdown drafted offline is fine; paste it into the issue or PR when you are connected.

## Running the game

```sh
pnpm install --frozen-lockfile
pnpm dev        # play it
pnpm test       # plays the opening arc headlessly
pnpm typecheck
```

After the first install, development, building and testing work offline.

## Commits

One logical change per commit, in the form `type(scope): subject` (`feat(story): Huda asks about the kettle`, `docs(narrative): add Yousef`). Do not commit `.env` files, keys or personal details.

## Credit

Credits are the contributor's choice: how, whether and under what name they appear. Ask before naming anyone.
