# Stages: which stage covers which arc

A stage is a ready-made saved game for one moment of the story, so a writer or designer can open the arc they are working on without replaying the day. Open one in the dev server (`pnpm dev`) with `?stage=<chapter>/<name>`, for example `http://localhost:5173/?stage=ch1/fig-lane`. Stages work in dev only. They can also be opened from the [debug panel](../../../systems/debug-panel.md) (backtick key, Stage tab: pick a chapter, then a stage), which also edits the state of a running game.

Stages are made by `scripts/make-stages.mjs` and kept in `dev/stages/<chapter>/<name>.json`. After changing the story or what a save holds, run `pnpm stages` to make them again; `test/saves.test.mjs` fails when one is stale. `pnpm docs:check` fails when a stage file in `dev/stages/<chapter>/` is not named in the first column of the stage table below, when a stage is named in two rows, when a row names a stage with no file, when a chapter with stage files has no `stages.md`, and when its `stages.md` has no stage table (a table headed `| Stage | ... |`, starting with a pipe).

## The stages

The list is in the same order as the stages in `scripts/make-stages.mjs`, so a stage added there without an entry here shows up when the two are compared. Add the new row at the same place in both. The debug panel lists the stages in the order of these rows (by the stage named in the first column; stages named in the same row sort alphabetically, and a stage the table does not name sorts last, alphabetically), so keep the rows in story order. Name a stage for the moment it opens at (`before-book`, `after-salma`), not for a phase or a system. Each chapter has its own folder in `dev/stages/` and its own `stages.md`.

| Stage | Open with | Where it starts | Covers |
|---|---|---|---|
| `camp` | `?stage=ch1/camp` | Out of the family tent, in Tent City, nobody spoken to yet | [Tent City and the gossip trail](scenes/d1-camp-and-map.md), [Q-map](quests/Q-map.md) |
| `huda` | `?stage=ch1/huda` | In the blue tent in front of Huda, before she has said a word | [Meeting Huda](scenes/d1-meet-huda.md) |
| `kettle` | `?stage=ch1/kettle` | Huda's kettle in her hands, in the camp | [Meeting Yousef](scenes/d1-meet-yousef.md) |
| `battery` | `?stage=ch1/battery` | The kettle is delivered and Sami's battery is in her hands | [Meeting Sami](scenes/d1-meet-sami.md) |
| `station` | `?stage=ch1/station` | On the open ground in front of Mazen's solar station, the battery in her hands | [Meeting Mazen](scenes/d1-meet-mazen.md), [E-mazen-battery](events/E-mazen-battery.md), [Q-phone](quests/Q-phone.md) |
| `cardboard` | `?stage=ch1/cardboard` | Phone back, Huda has said she cannot give her map away; the cardboard is still in the camp | [Q-map](quests/Q-map.md) |
| `pencil` | `?stage=ch1/pencil` | The cardboard is in her bag; the pencil is Amal's to lend | [Meeting Amal](scenes/d1-meet-amal.md) |
| `copy-map` | `?stage=ch1/copy-map` | Cardboard and pencil in hand, Huda waiting to sit down and copy the map | [Copying the map](scenes/d1-camp-and-map.md) |
| `map` | `?stage=ch1/map` | The map in her hands, the pencil returned to Amal, the map icon ready to click | [Q-map](quests/Q-map.md) |
| `fig-lane` | `?stage=ch1/fig-lane` | Just arrived in Fig Lane, every pile still there, her house not yet found | [Fig Lane: finding the house](scenes/d1-fig-lane.md) |
| `house-found` | `?stage=ch1/house-found` | She knows the blue-doored house is hers; the piles at her door are hers to clear | [Q-clear-rubble](quests/Q-clear-rubble.md) |
| `before-book` | `?stage=ch1/before-book` | One pile left before the book is found | [The book](scenes/d1-book.md), [Salma and the keyboard](scenes/d1-salma.md) |
| `after-salma` | `?stage=ch1/after-salma` | The book is read and Salma has been; the old laptop and the parts are ahead | [Her old laptop](scenes/d1-laptop.md), [Q-laptop](quests/Q-laptop.md) |
| `aid-open` | `?stage=ch1/aid-open` | Back in the camp at 13:00, the give-out just open, the queue out of the tents, nothing taken yet | [The give-out](scheduled/shelter-give-out.md), [Q-food-home](quests/Q-food-home.md) |
| `give-out` | `?stage=ch1/give-out` | The bowl eaten and the family's bag in her hands | [The give-out](scheduled/shelter-give-out.md), [Q-food-home](quests/Q-food-home.md) |
| `mazen-dusk` | `?stage=ch1/mazen-dusk` | At Mazen's station at 16:30, the copper sold and her phone charging, his lesson not yet given | [E-mazen-battery](events/E-mazen-battery.md) |
| `light-going` | `?stage=ch1/light-going` | Mazen has taught her; it is almost 19:00 and the light is about to go | [The light going, and home](scenes/d1-dusk-home.md) |
| `bedtime` | `?stage=ch1/bedtime` | In the family tent after dark, the bag handed over and the table laid, before she lies down | [The light going, and home](scenes/d1-dusk-home.md), [Q-food-home](quests/Q-food-home.md) |
| `day2-morning` | `?stage=ch1/day2-morning` | The second morning, in the tent after the night's sleep | [The light going, and home](scenes/d1-dusk-home.md) |

The tent opening is not a stage: the game does not keep itself during it, so play it with `?new` ([the tent](scenes/d1-tent.md)). There is no `rainy-day` stage yet: the game has no rain, so it is added when it does.
