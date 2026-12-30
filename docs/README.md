# Design docs

Where the game is planned. Start with `vision/`, then look at the index below for what exists and how far along it is.

| Folder | What lives there |
|---|---|
| `vision/` | one-pager, pillars |
| `world/` | bible, places, glossary |
| `characters/` | cast and one file per person |
| `story/` | arc, motifs, chapters with days, scenes and quests |
| `almanac/` | approved notebook entries |
| `systems/` | core loop and rule specs |
| `assets/` | asset checklist and requests |
| `roadmap/` | what each chapter must ship |
| `ideas/` | the idea pool; nothing there is canon |
| `decisions/` | accepted and rejected, one line each |
| `templates/` | one template per item type |

Every item has a header with `id` and `status` (`idea → candidate → approved → specced → built → shipped`, or `cut`). See `templates/README.md`.

```sh
pnpm docs:check    # ids unique, statuses valid, links resolve
pnpm docs:index    # rewrites the index below
```

## Index

<!-- index:start -->

### To build

Approved or specced but not built, or built in part (see each item's Build status).

| Id | Title | Status | Done |
|---|---|---|---|
| A1 | [A1: Rubble can be reused, once checked](almanac/A1-rubble-reuse.md) | approved | – |
| C-nour | [Protagonist: Nour (working name)](characters/nour.md) | approved | – |
| CH1 | [Chapter 1: the five-day demo](story/chapters/ch1/README.md) | approved | 1/6 |
| CH1-ARC-first-meetings | [First meetings: five neighbours, in order](story/chapters/ch1/first-meetings.md) | candidate | 0/5 |
| CH1-ARC-opening | [Opening arc: the first morning (revised)](story/chapters/ch1/opening.md) | specced | 6/11 |
| Q-food-home | [Quest: Bring food home](story/chapters/ch1/quests/Q-food-home.md) | specced | 4/5 |
| Q-laptop | [Quest: Repair your laptop with Sami](story/chapters/ch1/quests/Q-laptop.md) | specced | 2/5 |
| S-building | [System: Building (materials, stockpiles and lots)](systems/building.md) | candidate | 0/9 |
| S-core-loop | [Core Loop](systems/core-loop.md) | approved | 2/8 |
| S-language | [System: Language (English and Arabic)](systems/language.md) | specced | – |
| S-laptop-build | [Feature Spec: Laptop Build](systems/laptop-build.md) | specced | 3/9 |
| S-player-choice | [System: Player choice (who the player is: Nour or their own, their look, gender and name, and the camp's name)](systems/player-choice.md) | specced | 9/9 |
| S-power-budget | [System: Power Budget](systems/power-budget.md) | specced | – |
| S-rubble | [System: Rubble (clearing and what it gives)](systems/rubble.md) | candidate | 1/6 |
| S-shelter-aid | [System: The shelter and its food give-outs](systems/shelter-aid.md) | specced | 5/6 |
| S-window-fit | [System: Window fit (the zoom and how much of the world shows)](systems/window-fit.md) | specced | 3/5 |
| S-wishlist | [System: Wishlists (what she is saving for)](systems/wishlist.md) | candidate | 0/4 |

### Chapters

| Id | Title | Status | Done |
|---|---|---|---|
| CH1 | [Chapter 1: the five-day demo](story/chapters/ch1/README.md) | approved | 1/6 |

### Arcs

| Id | Title | Status | Done |
|---|---|---|---|
| CH1-ARC-first-meetings | [First meetings: five neighbours, in order](story/chapters/ch1/first-meetings.md) | candidate | 0/5 |
| CH1-ARC-opening | [Opening arc: the first morning (revised)](story/chapters/ch1/opening.md) | specced | 6/11 |

### Scenes

| Id | Title | Status | Done |
|---|---|---|---|
| CH1-D1-S01 | [Scene: In the tent, and the pamphlet](story/chapters/ch1/scenes/d1-tent.md) | built | – |
| CH1-D1-S02 | [Scene: Tent City, the blue tent and the map](story/chapters/ch1/scenes/d1-camp-and-map.md) | built | – |
| CH1-D1-S03 | [Scene: Fig Lane: finding the house](story/chapters/ch1/scenes/d1-fig-lane.md) | built | – |
| CH1-D1-S04 | [Scene: The book](story/chapters/ch1/scenes/d1-book.md) | built | – |
| CH1-D1-S05 | [Scene: Salma, the keyboard and the numbers](story/chapters/ch1/scenes/d1-salma.md) | built | – |
| CH1-D1-S06 | [Scene: Her old laptop](story/chapters/ch1/scenes/d1-laptop.md) | built | – |
| CH1-D1-S07 | [Scene: The light going, and home](story/chapters/ch1/scenes/d1-dusk-home.md) | built | – |
| CH1-D1-S08 | [Scene: First meeting, Huda in the blue tent](story/chapters/ch1/scenes/d1-meet-huda.md) | candidate | – |
| CH1-D1-S09 | [Scene: First meeting, Yousef outside, facing the water](story/chapters/ch1/scenes/d1-meet-yousef.md) | candidate | – |
| CH1-D1-S10 | [Scene: First meeting, Sami by the sea](story/chapters/ch1/scenes/d1-meet-sami.md) | candidate | – |
| CH1-D1-S11 | [Scene: First meeting, Mazen at the station](story/chapters/ch1/scenes/d1-meet-mazen.md) | candidate | – |
| CH1-D1-S12 | [Scene: First meeting, Amal in the classroom tent](story/chapters/ch1/scenes/d1-meet-amal.md) | candidate | – |

### Events

| Id | Title | Status | Done |
|---|---|---|---|
| E-mazen-battery | [Event: Mazen teaches her to read a battery](story/chapters/ch1/events/E-mazen-battery.md) | built | – |

### Scheduled

| Id | Title | Status | Done |
|---|---|---|---|
| SCH-shelter-give-out | [Scheduled: the shelter's food give-out](story/chapters/ch1/scheduled/shelter-give-out.md) | built | – |

### Quests

| Id | Title | Status | Done |
|---|---|---|---|
| Q-clear-rubble | [Quest: Clear pieces of rubble](story/chapters/ch1/quests/Q-clear-rubble.md) | built | – |
| Q-food-home | [Quest: Bring food home](story/chapters/ch1/quests/Q-food-home.md) | specced | 4/5 |
| Q-laptop | [Quest: Repair your laptop with Sami](story/chapters/ch1/quests/Q-laptop.md) | specced | 2/5 |
| Q-map | [Quest: Win the camp's trust, get the map](story/chapters/ch1/quests/Q-map.md) | built | – |
| Q-phone | [Quest: Get Nour's phone from the station](story/chapters/ch1/quests/Q-phone.md) | built | – |

### Characters

| Id | Title | Status | Done |
|---|---|---|---|
| C-adam | [Character: Adam](characters/adam.md) | candidate | – |
| C-amal | [Character: Amal](characters/amal.md) | candidate | – |
| C-aya | [Character: Aya](characters/aya.md) | candidate | – |
| C-basel | [Character: Basel](characters/basel.md) | candidate | – |
| C-bassam | [Character: Bassam](characters/bassam.md) | candidate | – |
| C-bilal | [Character: Bilal](characters/bilal.md) | candidate | – |
| C-dina | [Character: Dina](characters/dina.md) | candidate | – |
| C-dunya | [Character: Dunya](characters/dunya.md) | candidate | – |
| C-fadi | [Character: Fadi](characters/fadi.md) | candidate | – |
| C-fouad | [Character: Fouad](characters/fouad.md) | candidate | – |
| C-ghada | [Character: Ghada](characters/ghada.md) | candidate | – |
| C-hadi | [Character: Hadi](characters/hadi.md) | candidate | – |
| C-hiba | [Character: Hiba](characters/hiba.md) | built | – |
| C-huda | [Character: Huda](characters/huda.md) | candidate | – |
| C-ibtisam | [Character: Ibtisam](characters/ibtisam.md) | candidate | – |
| C-idris | [Character: Idris](characters/idris.md) | built | – |
| C-jad | [Character: Jad](characters/jad.md) | candidate | – |
| C-jamal | [Character: Jamal](characters/jamal.md) | candidate | – |
| C-jana | [Character: Jana](characters/jana.md) | candidate | – |
| C-leen | [Character: Leen](characters/leen.md) | candidate | – |
| C-majd | [Character: Majd](characters/majd.md) | candidate | – |
| C-mazen | [Character: Mazen](characters/mazen.md) | candidate | – |
| C-nabil | [Character: Nabil](characters/nabil.md) | candidate | – |
| C-nada | [Character: Nada](characters/nada.md) | candidate | – |
| C-nadia | [Character: Nadia](characters/nadia.md) | candidate | – |
| C-nour | [Protagonist: Nour (working name)](characters/nour.md) | approved | – |
| C-reem | [Character: Reem](characters/reem.md) | candidate | – |
| C-ruba | [Character: Ruba](characters/ruba.md) | candidate | – |
| C-salim | [Character: Salim](characters/salim.md) | candidate | – |
| C-samar | [Character: Samar](characters/samar.md) | candidate | – |
| C-sami | [Character: Sami](characters/sami.md) | candidate | – |
| C-suha | [Character: Suha](characters/suha.md) | candidate | – |
| C-tariq | [Character: Tariq](characters/tariq.md) | candidate | – |
| C-wafa | [Character: Wafa](characters/wafa.md) | candidate | – |
| C-walid | [Character: Walid](characters/walid.md) | candidate | – |
| C-wardeh | [Character: Teta Wardeh](characters/wardeh.md) | candidate | – |
| C-yousef | [Character: Yousef](characters/yousef.md) | candidate | – |
| C-zaid | [Character: Zaid](characters/zaid.md) | candidate | – |
| C-zeina | [Character: Zeina](characters/zeina.md) | built | – |

### Places

| Id | Title | Status | Done |
|---|---|---|---|
| P-fig-lane | [Place: Fig Lane (proposal)](world/places/fig-lane.md) | candidate | – |
| P-medical-tent | [Place: The medical tent](world/places/medical-tent.md) | built | – |
| P-ruined-home | [Place: The ruined house (Nour's old home)](world/places/ruined-home.md) | built | – |
| P-tent-city | [Place: Tent City (proposal)](world/places/tent-city.md) | idea | – |
| P-world-map | [Place: the world map (proposal)](world/places/world-map.md) | idea | – |

### Systems

| Id | Title | Status | Done |
|---|---|---|---|
| S-building | [System: Building (materials, stockpiles and lots)](systems/building.md) | candidate | 0/9 |
| S-core-loop | [Core Loop](systems/core-loop.md) | approved | 2/8 |
| S-day-clock | [System: Day Clock, light and shadow](systems/day-clock.md) | built | – |
| S-debug-panel | [System: Debug panel (dev only)](systems/debug-panel.md) | built | – |
| S-food-storage | [System: Storing food at home](systems/food-storage.md) | idea | – |
| S-items-trade | [System: Items and trade](systems/items-trade.md) | built | – |
| S-language | [System: Language (English and Arabic)](systems/language.md) | specced | – |
| S-laptop-build | [Feature Spec: Laptop Build](systems/laptop-build.md) | specced | 3/9 |
| S-money | [System: Money (cash and digital coins)](systems/money.md) | built | – |
| S-notice | [System: Notice (receiving an item, unlocking an achievement)](systems/notice.md) | built | – |
| S-phone | [System: Phone (the clock and the wallet)](systems/phone.md) | built | – |
| S-player-choice | [System: Player choice (who the player is: Nour or their own, their look, gender and name, and the camp's name)](systems/player-choice.md) | specced | 9/9 |
| S-power-budget | [System: Power Budget](systems/power-budget.md) | specced | – |
| S-relationships | [System: Relationships (hearts)](systems/relationships.md) | built | – |
| S-rubble | [System: Rubble (clearing and what it gives)](systems/rubble.md) | candidate | 1/6 |
| S-shelter-aid | [System: The shelter and its food give-outs](systems/shelter-aid.md) | specced | 5/6 |
| S-stamina | [System: Stamina, fatigue and food (shown on the body)](systems/stamina.md) | built | – |
| S-title-scene | [System: Title scene](systems/title-scene.md) | built | 3/3 |
| S-window-fit | [System: Window fit (the zoom and how much of the world shows)](systems/window-fit.md) | specced | 3/5 |
| S-wishlist | [System: Wishlists (what she is saving for)](systems/wishlist.md) | candidate | 0/4 |

### Almanac entries

| Id | Title | Status | Done |
|---|---|---|---|
| A1 | [A1: Rubble can be reused, once checked](almanac/A1-rubble-reuse.md) | approved | – |
| A2 | [A2: Coworking runs in solar shifts](ideas/A2-coworking-shifts.md) | candidate | – |
| A3 | [A3: Water and power are linked](ideas/A3-water-power.md) | candidate | – |
| A4 | [A4: Most olive trees were lost](ideas/A4-olive-trees.md) | candidate | – |
| A5 | [A5: Replanting and seed banks](ideas/A5-seed-banks.md) | candidate | – |
| A6 | [A6: Rations are counted for a household](almanac/A6-food-rations.md) | candidate | – |

### Ideas

| Id | Title | Status | Done |
|---|---|---|---|
| I-001 | [House-building arc: rebuilding the old house from its own rubble](ideas/I-001-house-building.md) | idea | – |
| I-002 | [Coworking-space arc: a shared room for work, built by the street](ideas/I-002-coworking-space.md) | idea | – |
| I-003 | [Olive-farming arc: back to the grove for the harvest](ideas/I-003-olive-farming.md) | idea | – |
| I-004 | [Remote-job arc: from small gigs to steady work](ideas/I-004-remote-job.md) | idea | – |
<!-- index:end -->
