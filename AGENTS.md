# AGENTS.md — Olive Sunrise

## For agents

This file is the one set of instructions for every coding agent (Claude Code, Codex, Cursor, Copilot, Gemini and others). `CLAUDE.md` only imports it (`@AGENTS.md`), so edit this file, never that one. Shared agent resources live in `.agents/`: `.agents/skills/<name>/SKILL.md` (a skill is a folder with a `SKILL.md`, `name` and `description` in its frontmatter). Tool folders such as `.claude/skills` link to `.agents/skills` and hold nothing of their own. Write instructions in plain terms, with no tool-specific commands or names, unless a line is marked as being for one tool.

## What this is

A cozy rebuilding game. You play Nour (working name), a software engineer who grew up on this street and was displaced from it into a tent camp a few years ago. When the war leaves it in ruins she goes back and rebuilds with what she has: a laptop, a broken solar panel and neighbours who know her. Rubble becomes bricks, power becomes work, seawater becomes drinking water, and one surviving olive tree becomes an orchard. The tone is warm, hopeful and dignified: never grim, voyeuristic or a savior story.

**Current stage:** Chapter 1 of the full game, built chapter by chapter. It began as a five-day demo; it is now shaped as part of the whole game, so the demo's size limits below (one street, one path, a short run) are the earlier cut, not the target. The design lives in `docs/` (see below); read the relevant file before building a feature, and update the doc when the design changes.

It is a pixel-art game built on two packages from [ragTech Pixel Kit](https://github.com/ragTechDev/pixel-kit), which lives in a separate repository: `@ragtechdev/pixel-sprites` (the art: maps, tiles, objects, avatars) and `@ragtechdev/pixel-engine` (the runtime: loop, input, camera, walking, doors, scenes). Guides for both are at https://ragtechdev.github.io/pixel-kit/#/docs/start.

## Design docs (`docs/`)

The whole game is planned in `docs/`, one file per item (character, place, chapter, day, scene, quest, system, Almanac entry), each with a header of `id` and `status` (`idea → candidate → approved → specced → built → shipped`, or `cut`). `docs/README.md` lists them all; `pnpm docs:check` validates ids, statuses and links, and `pnpm docs:index` rewrites the index. Read the relevant item before building, and update it when the design changes. Items are built chapter by chapter; Chapter 1 is the five-day demo.

| Where | Read it when |
|---|---|
| `vision/` | Starting any feature: the one-pager and the pillars, which settle arguments. If a feature fails one, cut or change it. |
| `world/`, `characters/` | Writing dialogue, characters, places or notebook text: the bible, the glossary, one file per person and place. |
| `story/` | Building or writing an arc: the overall arc, motifs and `chapters/chN/` with its arcs, quests, events, scheduled items and scenes (story is organised by what the player has done, not by day: see `story/README.md`). `chapters/ch1/` holds the demo's scope, flow and the opening arc. |
| `almanac/` | Adding or changing an Almanac entry. |
| `systems/` | Touching resources, power, water, the daily loop or any feature: `core-loop.md`, `laptop-build.md` and one spec per system. |
| `assets/` | Deciding what is art, what is engine and what is game code: the checklist and asset requests. |
| `roadmap/` | Checking what a chapter must ship and what is out of scope. |
| `ideas/` | Looking for or adding ideas. Nothing there is canon until approved. |
| `templates/`, `decisions/` | Writing any item: fill the template; check `decisions/` for what was already accepted or rejected. |
| `../CONTRIBUTING.md` | Who decides what and how work moves. |

### Pillars (short form)

1. **Hope through small, visible repair:** every action visibly changes the map or HUD, never only a number.
2. **Community over lone hero:** a neighbour acts, chooses or teaches in each feature; Nour does not fix everyone's problems.
3. **Dignity, not pity:** hardship is context, not identity; no suffering as spectacle, gore or jump scares.
4. **Truth woven in softly:** facts come through details and the Almanac, never lectures or moralising pop-ups.
5. **Cozy rhythm:** short loops, forgiving setbacks, no timers that threaten loss, no harm to neighbours from player mistakes.

### Story and world are co-created

Story, world, characters and the Almanac are made together, not owned by one person. Update the docs first, then the code. Do not re-propose anything rejected in `docs/decisions/`.

### Scope of Chapter 1 (the earlier demo cut, kept for reference)

New Chapter 1 design is not held to this list; see `docs/story/chapters/ch1/` for the current shape, such as the [first meetings](docs/story/chapters/ch1/first-meetings.md).


- **In:** rubble, bricks, scrap, cash notes and phone coins, water and saplings; stamina as olives, neighbours' hearts, trade, the phone and the shelter's give-out (all taught on Day 1); the brick maker, student (Salma), farmer, one Day 2 neighbour; one rainy day; the laptop build (5 parts); at least 4 Almanac entries unlocked through play.
- **Out for Chapter 1:** full seasons, tech tree, life cycle, audio polish, later chapters. Cut before adding.
- **Done when:** a full five-day run works without a crash, every action visibly changes the map or HUD, the student's arc has a start and a payoff, and a friend can play it by link or dev server. No player action may break the quest chain.

### Writing rules

- Show loss through objects, notes and small silences. Humour is welcome. Neighbours have opinions and can disagree with Nour.
- In a conversation with a neighbour Nour never speaks in a dialogue box: her replies are emotes above her head (see `docs/characters/nour.md`). Neighbours do the talking, so write their lines to stand alone and to answer her mark. When she is alone, her own thoughts do get a box with her face (finding her old house, reading her book, the light going): short, warm, never an explanation for the player.
- Nour is not a guide explaining the place to the player. She is friendly, warm and loving, in short sentences: practical, gently humorous at most, never sarcastic, and a symbol of dignity and hope. She thanks people, reassures her family and sees what can be mended. The player learns through her routines, her notebook and what neighbours say to her.
- Smiles, grins and blushes are kept for the moments of happiness in a main event, so they mean something; people's everyday idles use no expression, to keep the eye on the story. Emotes are small marks and may be used more freely.
- Danger (such as unexploded ordnance) appears as cleared-zone markers and memories, never as gameplay horror. The ending is continuation, not "everything fixed".
- Names in the docs are working names and placeholders; check before hard-coding them.
- A speaker is a person id (`"mother"`, `"nour"`), never a display name: `nameOf(id)` gives the name shown, so renames and translations lose no portrait (`test/speakers.test.mjs` checks). When a line names Nour, write `{player}`, not her name; when it names the tent city, write `{camp}`; when it says she, her, daughter or sister of the player, write `{they}`, `{them}`, `{their}`, `{They}`, `{child}` or `{sibling}`, so it follows the gender chosen, with a verb that reads the same for all three (`{They} brought`, never `{they} is`). Nothing about the player (a headscarf or not) says anything of faith.

## Layout

Code is split the way the docs are, so that each person can work in their own folder.

- `src/npcs/` (matches `docs/characters/`): one folder per neighbour, `src/npcs/<id>/`, with everything about that person: `profile.ts` (avatar look, the room they are in, where they stand, how they idle), `schedule.ts` (where they are through the day, as data: a default plan, and rules laid over it by hour, phase or story state, built with `routine()`; a plan can set the area they roam, `indoors`, `home`, a spot to stand `at` and a `pose`; the shared `EVENING` rule sends the camp home, and `atTheAid` puts the give-out's people at the table while it is open) and their words in `dialogue/`: `anyday.ts` (what they say on any day) and `moments.ts` (what they say at a moment of the story: dialogue sets, each with a `when`; a file per language will sit beside them). The words files are words only: they import only types, and only from `src/content/types.ts`, never rules (`test/content.test.mjs` checks). `types.ts` has `PersonDef`, `schedule.ts` the `Schedule` and `planAt`, and `index.ts` is the one registry (`PEOPLE`, `peopleIn`, `LOOK_OF`, `STATESMEN`, and `ANYDAY` and `MOMENTS`, which `src/story/dialogue.ts` reads): a new person is a new folder and one line in each list. `src/game/plan.ts` reads the schedule for the moment. Everyday, modest clothes for the work of the story (long sleeves, trousers or a long dress, closed shoes or sandals, a headscarf) in earthy colours. Nobody here is a costume; keep each look to one object. A family member who follows the player's headscarf may add, beside it, a `*_HAIR` (her hair when bareheaded) and a `*_COLOURS` (the player's hair colours she takes), used only by `src/npcs/family.ts`. Salma's look (`salma/`) and the statesmen of the pamphlet (`statesmen.ts`) are looks only. The player's mother and Lina follow the player's headscarf (`family.ts`: bareheaded beside a player without one, in the player's hair colour), so their `look` is read each time, never copied.
- `src/player/`: the player, apart from the neighbours because they are chosen and changed rather than met: Nour by default, or someone of the player's own. Nour's look is `nour.ts`; the player's choice (look, gender, name, the camp's name) is `rules.ts` (`playerChoice`, `playerLook`, `playerGender`, cleaned so only the kit's own values and plain-letter names get in; `lookOf` and `pickOf` turn a pick of the screen's controls into a look and back, with the modest range only under a headscarf) with its numbers (`LOOK_CONTROLS`: each control's tab, kind and values; `GENDER_START`) in `tuning.ts`, and the screen's words and the words for each gender (`PRONOUNS`) in `text.ts` (`docs/systems/player-choice.md`). Draw the player with `playerLook()`, never `NOUR_LOOK`.
- `src/places/` (matches `docs/world/places/`): one folder per place: `camp/` (map, `tents.ts`, `doors.ts`), `house-yard/` (the ruin to clear: map and `spots.ts` for the rubble piles, heap, Salma and spawn), `ruined-home/` (the inside of her old house, reached by her front door once the rubble is cleared: map, `HOME_PILES`, entry), `family-tent/` and `huda-tent/` (the interiors, with the bed and the father's walk), `world-map/` (the sheet Huda gives and its areas). `tent-room.ts` is the one room shape every tent shares, `theme.ts` the palette, `helpers.ts` the `at` and `put` shorthands and `index.ts` the registry. The camp and the yard are different worlds: only the map item travels between them. The yard is drawn in the kit's `ash` palette (a ruin: no grass and no trees until the game brings green back). Terrain is one character per 2x2-tile block, and objects are placed in tile coordinates on top.
- `src/systems/` (matches `docs/systems/`): one folder per system (`stamina/`, `phone/`, `aid/`, `trade/`, `items/`, `relationships/`, `hands/`, `settings/`, `day-clock/`), each with up to three files that are kept apart on purpose: `rules.ts` (what the story does: no drawing, no words), `tuning.ts` (the numbers: hours, prices, olives) and `text.ts` (the words only). Change a price or an hour in `tuning.ts`; change what is said in `text.ts`. A words function takes a number as an argument (`hintBuild(price)`) rather than importing it.
- `src/chapters/` (matches `docs/story/chapters/`): the story as it is played, `src/chapters/ch1/index.ts` composing the opening arc from `opening/<step>/`: `tent/` (opening, father, pamphlet), `errand/` (camp, Huda, kettle, Yousef), `map/` (the map and trips), `ruin/` (arrival, rubble, book, Salma, parts), `copy/` (copying the map) and `day/` (the sun and the dark). A step has `rules.ts` (order, what unlocks what), `text.ts` (the scripted scenes, quest line, pamphlet, notebook pages), `tuning.ts` and, where the picture has to follow the story, its choreography (`tent/choreography.ts` the opening shot, `copy/choreography.ts` the two sitting down, `ruin/work.ts` clearing a pile, `ruin/salma.ts` Salma at the yellow door). `hints.text.ts` and `errand/favours.text.ts` are words used by more than one step. A new arc adds a folder and one line to the chapter's `index.ts`.
- Words are separate from rules. A **words file** is `text.ts` or `*.text.ts` (in a system or a step), anything in `src/content/`, or a person's `src/npcs/<id>/dialogue/` files. Words files import only types, and only from `src/content/types.ts` or another words file, and `rules.ts` holds no spoken line (`test/content.test.mjs` checks). `src/story/types.ts` re-exports the types.
- `src/content/`: the shapes the words are written in (`types.ts`: `Talk`, `DialogueSet`, `When`...) and the calendar (seasons). Nothing else.
- `src/story/` (the small core every chapter uses, with no drawing and no words): `types.ts` (phases, the `Story` interface), `state.ts` (what the arc remembers), `context.ts` (the dialogue, the clock, `say` and `note`), `dialogue.ts` (picks what a person says to Nour now: the sets whose `when` (chapter, phase, hearts, hours, `state`; `day` only for what the calendar schedules) matches, highest `priority` first, then most specific, then what they say on any day), `when.ts` (the one matcher, shared by dialogue and schedules), `flags.ts` (the story-state names a `when.state` may ask for: `aid-open`, `copying-work`, ...; a leading `!` means not) and `tokens.ts` (fills `{player}` with her name and `{camp}` with the tent city's, in one pass). It uses the engine's `createDialogue` and `createClock`.
- `src/world/`: the world as code. `runtime.ts` is what it is made of, `rooms.ts` where things can walk and the doors, `people.ts` the neighbours' strolling and the father's walk, `interact.ts` what A does (speak, clear rubble with `editMap`), `scene.ts` one frame, `plan.ts` what the schedule says for now, `save.ts` saved games and `world.ts` puts them together. The hero moves with `createMover`, like the kit's demo.
- `src/render/`: the picture back to front. `draw.ts` paints a frame, with `camp-ground.ts` (the camp's ground and shore), `sun.ts` (light and shadows), `lamps.ts`, `marks.ts` and `item-art.ts`. No rules: it reads the runtime and the story.
- `src/theme.ts`: the one font and colour scheme for everything that is not pixel art: Macondo (self-hosted by `@fontsource/macondo`, never loaded from Google), cream paper with a dark brown ink for the dialogue box and the notebook, the same paper, slightly see-through and edged with olive leaves and olives, for the quest line and the controls hint. `applyTheme` puts it on the page as CSS variables, so a new look is a new `Theme` object. No component or stylesheet has a colour or a font of its own (`test/ui.test.mjs` checks), and every text and background pair keeps its contrast (`contrast`). Macondo is Latin only: if the game gains Arabic text, add an Arabic face to `theme.font` before the fallbacks.
- `src/ui/`: the words on screen as components over the canvas, each in its own file with its own stylesheet (`DialogueBox` with `PortraitHeart` for the trust hearts beside the speaker, `StaminaMeter`, `PhonePanel`, `WalletRow`, `BagRow`, `InventoryPanel` (with what the thing under the cursor is), `TouchPad` (a floating stick on the left, by default, or the four arrows by choice in the settings sheet, `controls.ts`; round icon buttons on the right: run, map, and speak or clear, which floats over the thing she faces and shows only then (`rt.actAt`); a tap anywhere moves the words on), `CustomizeSheet` (the customization screen before the opening: the picture, Nour or someone of the player's own, tabs of rows of the kit's values with sliders for lengths, their name (for their own) and the tent city's with a message beside a wrong one, Begin and Back; mounted on its own with `onConfirm(choice)` and `onBack()`, and it keeps every key from the game), `SettingsIcon` and `SettingsSheet` (a cog top-left, or Esc: the game waits, and a new game is asked about before the save is erased; the rules are `src/systems/settings/rules.ts`, the words `src/systems/settings/text.ts`), `ContactsSheet` (the phone's contact book: C, a click on the phone, or by choice when someone swaps numbers), `NotebookNote`, `PamphletSheet`, `MapIcon`, `MapSheet`, `SkipHint`, `TouchPad`, laid out by `HudColumn`), assembled by `mountUi` in `index.ts`. They are HTML, so text stays sharp and screen readers can read it, and they only read the story. What each shows is worked out in `view.ts` with no DOM, so it is tested in Node. The dialogue box and the notebook page sit on `paper.ts`, an SVG sheet (with `olives.ts` for the sprigs on the HUD's borders, and a `translucent` option) cut crooked, creased and speckled by one shared filter, and outlined twice in pen with seeded paths from `sketch.ts`. `src/page.css` styles the page round the game from the same theme.
- `src/debug/` (dev only; `docs/systems/debug-panel.md`): the debug panel, docked on the right in a dark monospace look of its own (the `dev*` colours and `fontMono` of `src/theme.ts`), in tabs (Stage, Story, Things, People, Body). The backtick key or a small "dev" button opens it; the backtick, Esc (heard before the game, so it does not open the settings) or the × closes it. `rules.ts` holds the checked edits to a save (refusing what the story does not allow), `view.ts` what it shows with no DOM, `DebugPanel.ts` the page. The Stage tab lists the stages in the order of the chapter's stage table, read by `scripts/stage-order.ts`. `main.ts` imports it behind `import.meta.env.DEV`, so the build has none of it; nothing else may import it (`test/debug-panel.test.mjs`).
- `src/title.ts` (with `src/title-keys.ts`, which leaves on a key's release so it never reaches the game), `src/systems/title/`, `src/render/title.ts`, `src/ui/TitleScreen.ts` and `src/places/title/`: the title scene (`docs/systems/title-scene.md`). The plain address opens on it, the neighbours gathered under the Olive Sunrise sign (page art on the paper sheet), and the world is made only once the player leaves it; links that say how to start (`src/start.ts`) skip it.
- `src/saves.ts` and `src/world/save.ts`: saved games in localStorage. The game keeps itself every few seconds at a quiet moment (never mid-sentence, fade or hand-over) in the `auto` slot, and the page loads it when the player leaves the title scene; how the address says to start is `src/start.ts` (only the plain address will show the title scene); `?new` starts again, `?slot=name` opens a named slot and `?stage=ch1/fig-lane` opens a ready-made stage from `dev/stages/<chapter>/` in dev only (made by `pnpm stages`; run it again after changing the story, and `test/saves.test.mjs` fails when one is stale; `docs/story/chapters/<chapter>/stages.md` lists which stage covers which arc, and `pnpm docs:check` fails when a stage file is not in the first column of its stage table, a stage is in two rows, a row has no stage file, the `stages.md` is missing, or it has no stage table). From the console, `oliveSave.save("name")`, `.load("name")`, `.list()`, `.export()` and `.import(name, text)` keep and restore a stage, to test without replaying the day. A save holds the story state and clock, the player's choice, where Nour is and the rubble left in the lane; bump `SAVE_VERSION` when that shape changes (a version listed in `READS` in `src/world/save.ts` still loads). `test/saves.test.mjs` checks it.
- `src/main.ts`: the game fills the window like a PC game. The engine's `fitWindow` picks a whole-number zoom and a view as large as the window holds, so a wider window shows more street, not bars; the zoom is the same in every room; the picture covers the window (clipped by under a zoomed pixel), and where it is larger than a room (a tall phone in the yard) `draw.ts` carries the ground on past the edge, mirrored, so no olive shows; the page is pinned (`100dvh`, no scroll, no pinch or double-tap zoom, no selection), the HUD keeps to the safe area, and `public/manifest.webmanifest` with the Apple web-app tags makes it full screen when added to an iPhone's home screen; `main.ts` restarts the loop on resize, attaches the keyboard to the window, toggles full screen with F and mounts the words.
- `.github/`: `CODEOWNERS`, issue forms, the PR template and the workflows (`pages.yml` publishes the game, `docs.yml` checks the docs). `scripts/docs.mjs`: the docs check and index; `scripts/stage-order.ts` reads a chapter's stage table (`stages.md`), shared by the docs check and the debug panel (no imports, so plain Node runs it).
- `preview/`: dev-only pages that show one piece on its own, to iterate without playing to it. `preview/map.html` (with `pnpm dev`, at `/preview/map.html`) is the world map with a button for each unlock key; `?k=start,market` picks the keys. `preview/customize.html` is the customization screen (`?grid` shows every value of every control and each gender's start, `?touch` zooms as a phone held sideways). Not part of the build. Add a page per piece (`preview/<piece>.html` and `.ts`).
- `test/`: `opening-*.test.mjs` play the opening arc headlessly with real input, one file per step (tent, camp, map, ruin, world), sharing `helpers.mjs`, and `opening-title.test.mjs` plays it all from the title scene (New game with the defaults, with a look and names of their own, and Continue); the others test looks, the map, content, the page chrome and the favicon (`pnpm test`).

### Where a change goes

Story and world live in `src/npcs/`, `src/places/`, `src/systems/` and `src/chapters/`, and the story docs; anyone who contributes may change any of it. Keep words in `text.ts` files and rules in `rules.ts`; never put a line of dialogue in code.

| The change | Files |
|---|---|
| What someone says on any day | `src/npcs/<id>/dialogue/anyday.ts` |
| What someone says at one moment of the story | a set in that person's `src/npcs/<id>/dialogue/moments.ts` (a `DialogueSet` with a `when`: chapter, phase, hearts or hours, never a day number) |
| A scripted scene, the quest line, a notebook page, the pamphlet | `src/chapters/chN/<arc>/<step>/text.ts`, used by the `rules.ts` beside it |
| A number: a price, an hour, olives, how long something takes | the `tuning.ts` of its system (`src/systems/<name>/`) or step |
| How a system works (stamina, phone, aid, trade) | `src/systems/<name>/rules.ts`, and `docs/systems/<name>.md` first |
| A new person | `src/npcs/<id>/profile.ts` (look, room, where they stand, idle) and `schedule.ts` (register it in `src/npcs/index.ts`), `src/npcs/<id>/dialogue/anyday.ts` and `moments.ts` (register them in `ANYDAY` and `MOMENTS` in `src/npcs/index.ts`), `docs/characters/<name>.md` |
| A new place | `src/places/<place>/` (map and spots; export it from `index.ts`), `docs/world/places/<place>.md` |
| A new arc or chapter | docs first (`docs/story/chapters/`), then `src/chapters/chN/<arc>/<step>/` (`rules.ts`, `text.ts`, `tuning.ts`) and its tests as `test/<arc>-<step>.test.mjs`, and its stages (the next row) |
| A new scene, quest or step a writer will want to open on its own | a block in `scripts/make-stages.mjs` just before the beat, a row in `docs/story/chapters/chN/stages.md` in the same order, named for the moment it opens at (`before-book`, not `book`), then `pnpm stages` and commit `dev/stages/chN/` |
| An idea that is not canon yet | `docs/ideas/` |
| Where someone is at what hour | `src/npcs/<id>/schedule.ts` (a default plan and rules by hour or phase) |
| What the player does each frame | `src/world/` (rooms, people, interaction, scene) |
| How the world is drawn | `src/render/` |

Every design item in `docs/` has an `id` and a `status`; after changing docs run `pnpm docs:check`, and after changing code `pnpm format`, `pnpm typecheck` and `pnpm test`.

## Where things go

- **Game-specific content stays here:** levels and maps, story and dialogue, game rules, saves, and art that only this game would use.
- **Anything another game could reuse belongs in pixel-kit**, not here: a new tile, object, icon or avatar part (`pixel-sprites`), or a new loop, input, camera, movement or scene feature (`pixel-engine`). Add it there by that repo's `CLAUDE.md`, release it, then use it here. When in doubt, ask.
- **Kit first, every time (no reminder needed).** Before writing any new shape, drawing helper, effect, tile, object or mechanism, ask "would a different game want this?" If yes, build it in pixel-kit first (with its test, changelog entry and README line, committed on a kit branch, not released until asked), then use it here and keep only this game's own numbers. Use the `kit-first` skill (`.agents/skills/kit-first/`) to do this. Examples already done this way: `paintShore` (shorelines), `waterway`, `meander`, `ramp` and `inPool` (streams and ponds), `softenGround` (rounded, rimmed ground edges) and `paintBank` (banks); the coast curve, the stream's route, the bridge and the pool's place stay in `src/places/world-map/coast.ts`.
- **Engine candidates:** before building a mechanism here that another game might want (dialogue, a day clock, an inventory), read "Telling game features from engine features" in pixel-kit's `packages/pixel-engine/CLAUDE.md`, which says what to generalize and what to keep. `docs/assets/asset-engine-checklist.md` records the verdicts for this game.
- **Kit features this game uses (engine, in the next release):** `stepToward`, `createWanderer`, `createTransition`, `createToss`, `fitWindow`, and in `/dom` `attachCross` and `attachHoldButton`; and, in pixel-sprites, `placeAvatar`, `avatarHandPoint`, `avatarPortrait`, `trimRaster`, `buildHeldObject`, `stampRasters`, `buildLeaf`, `buildHandshake`, `buildTentWalls` and `flameAt`, and the `overhead` objects (washing on its line) and the two-cell tent door. The people's strolling and running, the fade between places, an item handed over and the window fit all live in the kit; `src/world/` only gives them what Nour and the map are.
- **Kit features this game can use now:** `paintShore`, `shoreColors`, `softenGround`, `paintBank`, `waterway`, `meander`, `ramp`, `inPool` and the `reeds` shrub (pixel-sprites 0.25), `editMap` (pixel-sprites 0.16), and `createDialogue`, `createClock` and `legPoseOf` (pixel-engine 0.4). The new objects and icons (solar panel, rain barrel, rubble, almanac and the rest) are in pixel-sprites 0.16.

## Working on the kit and the game together

1. Clone pixel-kit next to this repo (`../pixel-kit`) and build it there with `pnpm install --frozen-lockfile && pnpm build`. The game imports the packages' built output, so rebuild after you change the kit.
2. Give your agent access to both folders, so one session can edit both (Claude Code: `claude --add-dir ../pixel-kit`; other tools: open a workspace with both).
3. Point the game at the local kit while you work: uncomment the `overrides` block at the bottom of `pnpm-workspace.yaml`, then `pnpm install`. **Never commit it uncommented.** CI and other contributors have no sibling checkout. Add a CI step that fails when `pnpm-workspace.yaml` contains an uncommented `link:`.
4. Release in batches, not per asset: when a set of kit changes is stable, release the kit package (see its `CLAUDE.md`), then comment the overrides out again and depend on the released version here.

## Supply chain

`pnpm-workspace.yaml` holds the settings, copied from pixel-kit. Keep them:

- Use pnpm, pinned in `packageManager`, and install with `--frozen-lockfile` in CI. Do not use npm or commit `package-lock.json`.
- `onlyBuiltDependencies: []`: dependency install scripts never run. Review any new warning; do not allow one by reflex.
- `minimumReleaseAge: 4320` (3 days) and `trustPolicy: no-downgrade`. Exceptions go in `trustPolicyExclude`, exact version only, with a comment saying why, and never without reviewing the package.
- **One exception, for our own scope:** `minimumReleaseAgeExclude: ['@ragtechdev/*']`. Without it, a fresh kit release cannot be installed for three days, and pnpm refuses it with `ERR_PNPM_NO_MATCHING_VERSION`.
- Add a dependency only after checking its size and licence.

## Rules carried over from pixel-kit

- **Constrained customization only.** Players choose from fixed masks and fixed palettes. No user-supplied art, no arbitrary images, no running user-supplied code. Colours are fixed palette names; where a hex colour is accepted, it goes through `parseHex` first.
- **Safe gestures only:** non-contact (wave, sparkle, tip a hat). Nothing contact-based or sexualizable.
- **No secrets**, API keys, `.env` files or personal data in the repo or its history.
- **Credit the art.** The `pixel-sprites` art is CC BY 4.0. Keep this line in the game's credits: *Pixel art from pixel-sprites by RAGTECH PTE. LTD., licensed under CC BY 4.0.* Do not change a licence without asking.

## Commands

```sh
pnpm install --frozen-lockfile   # or `pnpm install` the first time, to create the lockfile
pnpm dev         # run the game with live reload
pnpm build       # type-check, then build into dist/ (a relative base, so it runs from any folder or address)
pnpm preview     # serve the built game
pnpm typecheck   # type-check only
pnpm test        # play the opening arc headlessly (node runs the TypeScript directly)
pnpm format      # format src, content, test and scripts with Prettier (line width 140); `pnpm format:check` only checks
pnpm docs:check  # check the design docs' ids, statuses and links
```

## Working agreement

Start by proposing a short plan (steps and what changes) and wait for approval before a large change. Keep one logical change per commit, in the form `type(scope): subject`. Keep answers concise and ask at most one question at a time.

## Definition of done

Typecheck and `pnpm test` pass, the game builds and runs, and the README matches how the game actually works.
