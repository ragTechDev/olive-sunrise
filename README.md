# Olive Sunrise

A cozy, pixel-art rebuilding game built with [ragTech Pixel Kit](https://github.com/ragTechDev/pixel-kit). You play Nour, who stays on her street when the war leaves it in ruins, and rebuilds it with her neighbours: rubble becomes bricks, power becomes work, and one olive tree becomes an orchard. Chapter 1 (five days, one street) is playable: arrow keys or WASD to walk, Z or Space to speak or clear. The game saves itself in the browser (localStorage) and picks up where you left off; press Esc (or click the cog) for Settings, where you can start a new game, or open the page with `?new`.

```sh
pnpm install
pnpm dev            # play it, with live reload
pnpm test           # plays the opening arc headlessly
pnpm typecheck
pnpm format         # Prettier; `pnpm format:check` only checks
pnpm docs:check     # the design docs' ids, statuses and links (`pnpm docs:index` rewrites the index)
pnpm build          # type-checks and builds into dist/, which runs from any folder or address
```

The project uses [pnpm](https://pnpm.io), pinned in `package.json` (`corepack enable` if you do not have it).

## How the repo is organised

The design docs and the code are split the same way, so each person can work in their own folder.

```
docs/                   the game's plan: vision, world, characters, story, systems, ideas (docs/README.md)
  ideas/                a pool of ideas, nothing there is canon until approved
  templates/            one template per kind of item
src/
  characters/           one file per person: look, room, where they stand, how they idle (no words)
  places/               one folder per place: camp/, house-yard/, family-tent/, huda-tent/, world-map/
  content/              every word: scenes, quest lines, notebook pages, what people say
    characters/         what each person says on any day
    ch1/opening/        the opening arc's words, by step; add an arc as its own folder
  story/                the rules of the story: phases, what unlocks what, what a day remembers
  game/                 the world as code: walking, interaction, people moving, drawing
  ui/                   the words on screen (dialogue box, quest line, map, notebook), over the canvas
  theme.ts, main.ts     the fonts and colours; connecting the game to the page
test/                   the opening arc played headlessly, one file per step, plus the checks on content and docs
scripts/                the docs check and index
```

### Where does it go?

| I want to… | Go to |
|---|---|
| Write or change what someone says | `src/content/` (any day: `characters/<id>.ts`; one moment of the story: `ch1/opening/camp.ts`) |
| Add a person | a file in `src/characters/`, a file in `src/content/characters/`, and `docs/characters/` |
| Add or change a place | `src/places/<place>/` and `docs/world/places/` |
| Add an arc | `src/content/chN/<arc>/`, `src/story/chN/<arc>/`, `docs/story/chapters/chN/<arc>.md` |
| Add an idea for the story | `docs/ideas/` |
| Add a notebook (Almanac) page | `docs/almanac/`, then `src/content/` |
| Change the pictures, fonts or colours | `src/ui/`, `src/theme.ts` |

The guides for the kit are at <https://ragtechdev.github.io/pixel-kit/#/docs/start>: the sprites (tiles, objects, avatars, colours) and the engine (the loop, input, camera, walking, doors and scenes).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md): how we work together, how issues and pull requests work, the design docs in [docs/](docs/README.md), and the templates in `docs/templates/` for characters, places, chapters, days, scenes, quests, systems, assets and Almanac entries.

## Working with a coding agent

`CLAUDE.md` tells an agent how this project is set up, where each kind of thing goes, what belongs here and what belongs in pixel-kit, and the rules to keep (fixed art and palettes, safe gestures, the supply-chain settings).

## Credits

Pixel art from pixel-sprites by RAGTECH PTE. LTD., licensed under CC BY 4.0. Keep this line in your game's credits.
