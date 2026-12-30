# Stages: which stage covers which arc

A stage is a ready-made saved game for one moment of the story, so a writer or designer can open the arc they are working on without replaying the day. Open one in the dev server (`pnpm dev`) with `?stage=<chapter>/<name>`, for example `http://localhost:5173/?stage=ch1/fig-lane`. Stages work in dev only. They can also be opened from the [debug panel](../../../systems/debug-panel.md) (backtick key, Stage tab: pick a chapter, then a stage), which also edits the state of a running game.

Stages are made by `scripts/make-stages.mjs` and kept in `dev/stages/<chapter>/<name>.json`. After changing the story or what a save holds, run `pnpm stages` to make them again; `test/saves.test.mjs` fails when one is stale. `pnpm docs:check` fails when a stage in `dev/stages/` is missing from the list below.

## The stages

The list is in the same order as the stages in `scripts/make-stages.mjs`, so a stage added there without an entry here shows up when the two are compared. Add the new row at the same place in both. Name a stage for the moment it opens at (`before-book`, `after-salma`), not for a phase or a system. Each chapter has its own folder in `dev/stages/` and its own `stages.md`.

"Where it starts" gives the room, Nour's tile (x, y) and the way she faces, then the moment. The script walks her there before it keeps the stage: in front of the person or thing that starts its scene, so opening the stage and pressing A starts it. Three stages start another way: `map` (the map key), `after-salma` (one step up through her door) and `light-going` (the clock reaching 19:00, with nothing to press). Three are start points with no scene in front of her: `camp` (the gossip trail is any neighbour she walks up to), `give-out` (the bag goes home, or the copper to Mazen first, both a walk away) and `day2-morning` (the day begins as she wakes). `test/saves.test.mjs` checks the room and tile of every stage, that she has talked only to the neighbours the arc has met by then (the script also fails if anyone else has spoken to her on the way), and that its scene starts from there, so change both when a stage's place changes.

| Stage | Open with | Where it starts | Covers |
|---|---|---|---|
| `camp` | `?stage=ch1/camp` | **Tent City, (6, 8), facing down:** just out of the family tent's door, nobody spoken to yet | [Tent City and the gossip trail](scenes/d1-camp-and-map.md), [Q-map](quests/Q-map.md) |
| `huda` | `?stage=ch1/huda` | **The blue tent, (3, 4), facing up:** in front of Huda, before she has said a word | [Meeting Huda](scenes/d1-meet-huda.md) |
| `kettle` | `?stage=ch1/kettle` | **Tent City, (9, 11), facing up:** in front of Yousef, Huda's kettle in her hands | [Meeting Yousef](scenes/d1-meet-yousef.md) |
| `battery` | `?stage=ch1/battery` | **Tent City, (27, 10), facing up:** in front of Sami; the kettle is delivered and his battery is in her hands | [Meeting Sami](scenes/d1-meet-sami.md) |
| `station` | `?stage=ch1/station` | **Tent City, (9, 18), facing down:** in front of Mazen at his solar station, the battery in her hands | [Meeting Mazen](scenes/d1-meet-mazen.md), [E-mazen-battery](events/E-mazen-battery.md), [Q-phone](quests/Q-phone.md) |
| `cardboard` | `?stage=ch1/cardboard` | **Tent City, (20, 7), facing down:** facing the first piece of cardboard; her phone is back and Huda has said she cannot give her map away | [Q-map](quests/Q-map.md) |
| `pencil` | `?stage=ch1/pencil` | **The classroom tent, (5, 4), facing up:** in front of Amal, the cardboard in her bag; the pencil is Amal's to lend | [Meeting Amal](scenes/d1-meet-amal.md) |
| `copy-map` | `?stage=ch1/copy-map` | **The blue tent, (3, 4), facing up:** in front of Huda, cardboard and pencil in hand, Huda waiting to sit down and copy the map | [Copying the map](scenes/d1-camp-and-map.md) |
| `map` | `?stage=ch1/map` | **Tent City, (23, 5), facing down:** out of the classroom tent, the map in her hands, the pencil returned to Amal, the map icon ready to click | [Q-map](quests/Q-map.md) |
| `fig-lane` | `?stage=ch1/fig-lane` | **Fig Lane, (9, 13), facing up:** just arrived, every pile still there, her house not yet found | [Fig Lane: finding the house](scenes/d1-fig-lane.md) |
| `house-found` | `?stage=ch1/house-found` | **Fig Lane, (13, 8), facing up:** facing the first of her piles; she knows the blue-doored house is hers | [Q-clear-rubble](quests/Q-clear-rubble.md) |
| `before-book` | `?stage=ch1/before-book` | **Fig Lane, (15, 8), facing up:** facing the last pile before the book is found | [The book](scenes/d1-book.md), [Salma and the keyboard](scenes/d1-salma.md) |
| `after-salma` | `?stage=ch1/after-salma` | **Fig Lane, (15, 6), facing up:** on the step of her door, now clear; the book is read and Salma has been, and the old laptop and the parts are ahead | [Her old laptop](scenes/d1-laptop.md), [Q-laptop](quests/Q-laptop.md) |
| `aid-open` | `?stage=ch1/aid-open` | **Tent City, (21, 17), facing up:** in front of Dalia at the give-out's table at 13:00, the queue out of the tents, nothing taken yet | [The give-out](scheduled/shelter-give-out.md), [Q-food-home](quests/Q-food-home.md) |
| `give-out` | `?stage=ch1/give-out` | **Tent City, (21, 17), facing up:** by the give-out's table, the bowl eaten and the family's bag in her hands | [The give-out](scheduled/shelter-give-out.md), [Q-food-home](quests/Q-food-home.md) |
| `mazen-dusk` | `?stage=ch1/mazen-dusk` | **Tent City, (9, 18), facing down:** in front of Mazen at his station at 16:30, the copper sold and her phone charging, his lesson not yet given | [E-mazen-battery](events/E-mazen-battery.md) |
| `light-going` | `?stage=ch1/light-going` | **Tent City, (9, 18), facing down:** by Mazen, who has taught her; it is almost 19:00 and the light is about to go | [The light going, and home](scenes/d1-dusk-home.md) |
| `bedtime` | `?stage=ch1/bedtime` | **The family tent, (6, 3), facing right:** facing her mattress after dark, the bag handed over and the table laid, before she lies down | [The light going, and home](scenes/d1-dusk-home.md), [Q-food-home](quests/Q-food-home.md) |
| `day2-morning` | `?stage=ch1/day2-morning` | **The family tent, (5, 4), facing right:** the second morning, after the night's sleep | [The light going, and home](scenes/d1-dusk-home.md) |

The tent opening is not a stage: the game does not keep itself during it, so play it with `?new` ([the tent](scenes/d1-tent.md)). There is no `rainy-day` stage yet: the game has no rain, so it is added when it does.

The debug panel is not built yet; it will be mentioned here when it is.
