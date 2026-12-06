# Contributing to Olive Sunrise

Welcome. This is a two-person project, with room for more.

## Who decides what

- **Story and world design is decided by the story owner** (Walaa Volidis, asked for review by hand on a pull request that changes them; see `.github/CODEOWNERS`): the pillars and tone, characters, the narrative bible, the Almanac, each day's beats, the maps and the people. Anyone may suggest and prototype; nothing in these areas goes into `main` without that owner's approval, and the owner can reject or roll back any of it.
- **The code** (`src/story/`, `src/game/`, `src/ui/`, tests, build) is decided by whoever owns the work in the issue, and reviewed by the other person.
- **Story and world in code** live in their own folders so they can be edited alone: `src/characters/` (one file per person), `src/places/` (one folder per place) and `src/content/` (the words). They match `docs/characters/`, `docs/world/places/` and `docs/story/`.
- The pillars in `docs/vision/pillars.md` settle arguments. If something fails one, change or cut it.

## Where ideas start

Add them to `docs/ideas/` with its template: missions, beats, characters, places, Almanac entries. Nothing there is canon. This repo is public, so keep real people, homes and private experiences out: change and combine details first. The story owner accepts an idea, then it is written up with a template in `docs/templates/` and goes into `docs/characters/`, `docs/world/`, `docs/story/` or `docs/almanac/`.

## How work moves

1. **Everything starts as an issue.** Use the forms (story scene, character, Almanac entry, feature, bug). Each says what "done" means. Assign yourself, or ask to be assigned.
2. **Work on a branch**, named `type/short-name` (`feat/day2-salma`, `docs/huda-character`).
3. **Open a pull request** early; a draft is fine. Fill in the checklist.
4. **Suggesting a story or world change?** Open a draft PR or an issue labelled `proposal`. The story owner marks it `accepted` or `rejected` and the decision goes on one line in `docs/decisions/README.md`. A prototype is only a way of showing the idea.
5. **Rolling back:** use the *Revert* button on the merged PR. The owner of the area can always ask for this, and does not need a reason.

## Keeping it small

Short, self-contained issues and small PRs, merged often. Avoid long-lived branches: several short sessions of work are easier to merge than one long one. Plain Markdown drafted offline is fine; paste it into the issue or PR when you are connected.

## Running the game

```sh
pnpm install --frozen-lockfile
pnpm dev        # play it
pnpm test       # plays Day 1 headlessly
pnpm typecheck
```

After the first install, development, building and testing work offline.

## Commits

One logical change per commit, in the form `type(scope): subject` (`feat(story): Huda asks about the kettle`, `docs(narrative): add Yousef`). Do not commit `.env` files, keys or personal details.

## Credit

Credits are the contributor's choice: how, whether and under what name they appear. Ask before naming anyone.
