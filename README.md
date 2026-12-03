# Olive Sunrise

A pixel-art game built with [ragTech Pixel Kit](https://github.com/ragTechDev/pixel-kit). It starts as a small town and a house you can walk into: arrow keys or WASD to walk, and step onto the door, and out through the gap in the wall to come back.

```sh
pnpm install
pnpm dev
```

`pnpm build` type-checks and builds the game into `dist/`, which runs from any folder or address. The project uses [pnpm](https://pnpm.io), pinned in `package.json` (`corepack enable` if you do not have it).

## Where to start

- `src/places/` is the world, one folder per place. Change a letter in a map, or add an object, and the picture and what blocks the hero change together.
- `src/characters/` is the people, one file each: how they look, where they are and what they say.
- `src/content/` is the words of the story, and `src/story/` its rules, one file per step of the day.
- `src/game/` is what happens: the hero, the people moving, what A does and the picture.
- `src/main.ts` connects it to the page.

The guides are at <https://ragtechdev.github.io/pixel-kit/#/docs/start>: the sprites (tiles, objects, avatars, colours) and the engine (the loop, input, camera, walking, doors and scenes).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md): who decides what, how issues and pull requests work, the design docs in [docs/](docs/README.md), and the templates in `docs/templates/` for characters, places, chapters, days, scenes, quests, systems, assets and Almanac entries.

## Working with a coding agent

`CLAUDE.md` tells an agent how this project is set up, what belongs here and what belongs in pixel-kit, and the rules to keep (fixed art and palettes, safe gestures, the supply-chain settings). Fill in its first section about your game.

## Credits

Pixel art from pixel-sprites by RAGTECH PTE. LTD., licensed under CC BY 4.0. Keep this line in your game's credits.
