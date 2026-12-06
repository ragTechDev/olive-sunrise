# Design docs

Where the game is planned. Start with `vision/`, then look at the index below for what exists and how far along it is.

| Folder | What lives there | Decided by |
|---|---|---|
| `vision/` | one-pager, pillars | story owner |
| `world/` | bible, places, glossary | story owner |
| `characters/` | cast and one file per person | story owner |
| `story/` | arc, motifs, chapters with days, scenes and quests | story owner |
| `almanac/` | approved notebook entries | story owner |
| `systems/` | core loop and rule specs | code owner |
| `assets/` | asset checklist and requests | code owner |
| `roadmap/` | what each chapter must ship | both |
| `ideas/` | the idea pool; nothing there is canon | anyone adds |
| `decisions/` | accepted and rejected, one line each | story owner |
| `templates/` | one template per item type | story owner |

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

### Days

| Id | Title | Status |
|---|---|---|
| CH1-D1 | [Day 1 Opening Scene (revised)](story/chapters/ch1/day-1-opening.md) | built |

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
| P-tent-city | [Place: Tent City (proposal)](world/places/tent-city.md) | idea |
| P-world-map | [Place: the world map (proposal)](world/places/world-map.md) | idea |

### Systems

| Id | Title | Status |
|---|---|---|
| S-core-loop | [Core Loop](systems/core-loop.md) | built |
| S-day-clock | [System: Day Clock and the Sun Arc](systems/day-clock.md) | built |
| S-laptop-build | [Feature Spec: Laptop Build](systems/laptop-build.md) | built |
| S-power-budget | [System: Power Budget](systems/power-budget.md) | specced |

### Almanac entries

| Id | Title | Status |
|---|---|---|
| A1 | [A1: Rubble can be reused, once checked](almanac/A1-rubble-reuse.md) | approved |
| A2 | [A2: Coworking runs in solar shifts](ideas/A2-coworking-shifts.md) | candidate |
| A3 | [A3: Water and power are linked](ideas/A3-water-power.md) | candidate |
| A4 | [A4: Most olive trees were lost](ideas/A4-olive-trees.md) | candidate |
| A5 | [A5: Replanting and seed banks](ideas/A5-seed-banks.md) | candidate |
<!-- index:end -->
