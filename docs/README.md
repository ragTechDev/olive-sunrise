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

### Chapters

| Id | Title | Status |
|---|---|---|
| CH1 | [Chapter 1: the five-day demo](story/chapters/ch1/README.md) | built |

### Arcs

| Id | Title | Status |
|---|---|---|
| CH1-ARC-opening | [Opening arc: the first morning (revised)](story/chapters/ch1/opening.md) | built |

### Events

| Id | Title | Status |
|---|---|---|
| E-mazen-battery | [Event: Mazen teaches her to read a battery](story/chapters/ch1/events/E-mazen-battery.md) | built |

### Scheduled

| Id | Title | Status |
|---|---|---|
| SCH-shelter-give-out | [Scheduled: the shelter's food give-out](story/chapters/ch1/scheduled/shelter-give-out.md) | built |

### Quests

| Id | Title | Status |
|---|---|---|
| Q-food-home | [Quest: Bring food home](story/chapters/ch1/quests/Q-food-home.md) | built |
| Q-map | [Quest: Win the camp's trust, get the map](story/chapters/ch1/quests/Q-map.md) | built |
| Q-phone | [Quest: Get Nour's phone from the station](story/chapters/ch1/quests/Q-phone.md) | built |

### Characters

| Id | Title | Status |
|---|---|---|
| C-adam | [Character: Adam](characters/adam.md) | candidate |
| C-amal | [Character: Amal](characters/amal.md) | candidate |
| C-aya | [Character: Aya](characters/aya.md) | candidate |
| C-basel | [Character: Basel](characters/basel.md) | candidate |
| C-bassam | [Character: Bassam](characters/bassam.md) | candidate |
| C-bilal | [Character: Bilal](characters/bilal.md) | candidate |
| C-dina | [Character: Dina](characters/dina.md) | candidate |
| C-dunya | [Character: Dunya](characters/dunya.md) | candidate |
| C-fadi | [Character: Fadi](characters/fadi.md) | candidate |
| C-fouad | [Character: Fouad](characters/fouad.md) | candidate |
| C-ghada | [Character: Ghada](characters/ghada.md) | candidate |
| C-hadi | [Character: Hadi](characters/hadi.md) | candidate |
| C-huda | [Character: Huda](characters/huda.md) | candidate |
| C-ibtisam | [Character: Ibtisam](characters/ibtisam.md) | candidate |
| C-jad | [Character: Jad](characters/jad.md) | candidate |
| C-jamal | [Character: Jamal](characters/jamal.md) | candidate |
| C-jana | [Character: Jana](characters/jana.md) | candidate |
| C-leen | [Character: Leen](characters/leen.md) | candidate |
| C-majd | [Character: Majd](characters/majd.md) | candidate |
| C-mazen | [Character: Mazen](characters/mazen.md) | candidate |
| C-nabil | [Character: Nabil](characters/nabil.md) | candidate |
| C-nada | [Character: Nada](characters/nada.md) | candidate |
| C-nadia | [Character: Nadia](characters/nadia.md) | candidate |
| C-nour | [Protagonist: Nour (working name)](characters/nour.md) | approved |
| C-reem | [Character: Reem](characters/reem.md) | candidate |
| C-ruba | [Character: Ruba](characters/ruba.md) | candidate |
| C-salim | [Character: Salim](characters/salim.md) | candidate |
| C-samar | [Character: Samar](characters/samar.md) | candidate |
| C-suha | [Character: Suha](characters/suha.md) | candidate |
| C-tariq | [Character: Tariq](characters/tariq.md) | candidate |
| C-wafa | [Character: Wafa](characters/wafa.md) | candidate |
| C-walid | [Character: Walid](characters/walid.md) | candidate |
| C-wardeh | [Character: Teta Wardeh](characters/wardeh.md) | candidate |
| C-zaid | [Character: Zaid](characters/zaid.md) | candidate |

### Places

| Id | Title | Status |
|---|---|---|
| P-fig-lane | [Place: Fig Lane (proposal)](world/places/fig-lane.md) | idea |
| P-ruined-home | [Place: The ruined house (Nour's old home)](world/places/ruined-home.md) | built |
| P-tent-city | [Place: Tent City (proposal)](world/places/tent-city.md) | idea |
| P-world-map | [Place: the world map (proposal)](world/places/world-map.md) | idea |

### Systems

| Id | Title | Status |
|---|---|---|
| S-core-loop | [Core Loop](systems/core-loop.md) | built |
| S-day-clock | [System: Day Clock, light and shadow](systems/day-clock.md) | built |
| S-food-storage | [System: Storing food at home](systems/food-storage.md) | idea |
| S-items-trade | [System: Items and trade](systems/items-trade.md) | built |
| S-laptop-build | [Feature Spec: Laptop Build](systems/laptop-build.md) | built |
| S-money | [System: Money (cash and digital coins)](systems/money.md) | built |
| S-phone | [System: Phone (the clock and the wallet)](systems/phone.md) | built |
| S-power-budget | [System: Power Budget](systems/power-budget.md) | specced |
| S-relationships | [System: Relationships (hearts)](systems/relationships.md) | built |
| S-shelter-aid | [System: The shelter and its food give-outs](systems/shelter-aid.md) | built |
| S-stamina | [System: Stamina (olives) and food](systems/stamina.md) | built |

### Almanac entries

| Id | Title | Status |
|---|---|---|
| A1 | [A1: Rubble can be reused, once checked](almanac/A1-rubble-reuse.md) | approved |
| A2 | [A2: Coworking runs in solar shifts](ideas/A2-coworking-shifts.md) | candidate |
| A3 | [A3: Water and power are linked](ideas/A3-water-power.md) | candidate |
| A4 | [A4: Most olive trees were lost](ideas/A4-olive-trees.md) | candidate |
| A5 | [A5: Replanting and seed banks](ideas/A5-seed-banks.md) | candidate |
| A6 | [A6: Rations are counted for a household](almanac/A6-food-rations.md) | candidate |

### Ideas

| Id | Title | Status |
|---|---|---|
| I-001 | [House-building arc: rebuilding the old house from its own rubble](ideas/I-001-house-building.md) | idea |
| I-002 | [Coworking-space arc: a shared room for work, built by the street](ideas/I-002-coworking-space.md) | idea |
| I-003 | [Olive-farming arc: back to the grove for the harvest](ideas/I-003-olive-farming.md) | idea |
| I-004 | [Remote-job arc: from small gigs to steady work](ideas/I-004-remote-job.md) | idea |
<!-- index:end -->
