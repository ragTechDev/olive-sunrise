# Olive Sunrise

A cozy, pixel-art rebuilding game built with [ragTech Pixel Kit](https://github.com/ragTechDev/pixel-kit). You play Nour, who stays on her street when the war leaves it in ruins, and rebuilds it with her neighbours: rubble becomes bricks, power becomes work, and one olive tree becomes an orchard. Chapter 1 (five days, one street) is playable: it opens on a title scene, the neighbours gathered under the Olive Sunrise sign, and then arrow keys or WASD walk, Z or Space speak or clear. The game saves itself in the browser (localStorage) and picks up where you left off; press Esc (or click the cog) for Settings, where you can start a new game, or open the page with `?new` (that, `?slot=name` and, in dev, `?stage=...` skip the title scene).

 ![The opening scene of Olive Sunrise](public/olive-sunrise-gif.gif)

![Walking around the tent camp, into Huda's tent and talking with Yousef](public/olive-sunrise-2-gif.gif)

```sh
pnpm install
pnpm dev            # play it, with live reload
pnpm test           # plays the opening arc headlessly
pnpm typecheck
pnpm format         # Prettier; `pnpm format:check` only checks
pnpm docs:check     # the design docs' ids, statuses and links (`pnpm docs:index` rewrites the index)
pnpm build          # type-checks and builds into dist/, which runs from any folder or address
```

Under `pnpm dev` there is a debug panel for jumping to a story state without playing to it: press the backtick key (or click the small "dev" button, bottom left); Esc, the backtick or × closes it. Tabs: Stage (pick a chapter, then a ready-made stage), Story (phase, errand step, map, time), Things (items, cash, coins), People (everyone's hearts and whether they are in her phone, with search) and Body (stamina, the phone). A request the story does not allow is refused with a message. The build leaves it out. See [the design](docs/systems/debug-panel.md).

The project uses [pnpm](https://pnpm.io), pinned in `package.json` (`corepack enable` if you do not have it).

## How the repo is organised

The design docs and the code are split the same way, so each person can work in their own folder.

```
docs/                   the game's plan: vision, world, characters, story, systems, ideas (docs/README.md)
  ideas/                a pool of ideas, nothing there is canon until approved
  templates/            one template per kind of item
src/
  npcs/                 one folder per neighbour: profile, schedule and dialogue/ (their words)
  player/               Nour, the player: her look, and later avatar customization
  places/               one folder per place: camp/, house-yard/, family-tent/, huda-tent/, world-map/
  systems/              one folder per system (stamina, phone, aid, trade, ...): rules.ts, tuning.ts (numbers), text.ts (words)
  chapters/ch1/         the story as it is played: opening/<step>/ with rules.ts, text.ts, tuning.ts and the step's choreography
  story/                the small core every chapter uses: state, context, the matcher, flags, dialogue picking
  content/              the shapes the words are written in, and the calendar
  world/                the world as code: walking, interaction, people moving, saves
  render/               the picture: ground, sun, lamps, marks, item art
  ui/                   the words on screen (dialogue box, quest line, map, notebook), over the canvas
  debug/                the dev-only debug panel (left out of the build)
  theme.ts, main.ts     the fonts and colours; connecting the game to the page
dev/stages/            ready-made saved games for testing (`pnpm stages`); not part of the build
test/                   the opening arc played headlessly, one file per step, plus the checks on content and docs
scripts/                the docs check and index
```

### Where does it go?

| I want to… | Go to |
|---|---|
| Write or change what someone says | `src/npcs/<id>/dialogue/` (`anyday.ts`; one moment of the story: `moments.ts`) |
| Add a person | a folder `src/npcs/<id>/` (profile, schedule, dialogue), and `docs/characters/` |
| Add or change a place | `src/places/<place>/` and `docs/world/places/` |
| Add an arc | `src/chapters/chN/<arc>/<step>/` (`rules.ts`, `text.ts`), `docs/story/chapters/chN/<arc>.md` |
| Add an idea for the story | `docs/ideas/` |
| Add a notebook (Almanac) page | `docs/almanac/`, then the `text.ts` of the step or system that unlocks it |
| Change the pictures, fonts or colours | `src/ui/`, `src/theme.ts` |

The guides for the kit are at <https://ragtechdev.github.io/pixel-kit/#/docs/start>: the sprites (tiles, objects, avatars, colours) and the engine (the loop, input, camera, walking, doors and scenes).

## Built with pixel-kit

Olive Sunrise is built on two packages from [ragTech Pixel Kit](https://github.com/ragTechDev/pixel-kit): `@ragtechdev/pixel-sprites` draws the maps, tiles, objects and avatars, and `@ragtechdev/pixel-engine` runs the loop, input, camera, walking, doors and scenes. The game keeps only what is its own (the story, the words, the rules) and anything another game could reuse goes back into the kit.

![A pixel-kit scene](public/pixel-kit-gif.gif)

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md): how we work together, how issues and pull requests work, the design docs in [docs/](docs/README.md), and the templates in `docs/templates/` for characters, places, chapters, days, scenes, quests, systems, assets and Almanac entries.

## Working with a coding agent

`AGENTS.md` tells an agent (any tool; `CLAUDE.md` imports it) how this project is set up, where each kind of thing goes, what belongs here and what belongs in pixel-kit, and the rules to keep (fixed art and palettes, safe gestures, the supply-chain settings).

## Credits

Pixel art from pixel-sprites by RAGTECH PTE. LTD., licensed under CC BY 4.0. Keep this line in your game's credits.
