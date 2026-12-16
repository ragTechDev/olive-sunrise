---
id: S-stamina
type: system
status: built
code: src/systems/stamina/
---

# System: Stamina (olives) and food

- **Where:** (`src/systems/stamina/`).
- **Player-facing goal (one sentence):** Nour does heavy work on a full stomach, so she looks for food, shares it, and brings some home.
- **Pillars served:** 1 (eating visibly restores her); 2 (food comes from neighbours and the shelter, and she brings it home to her family); 5 (nothing bad happens at zero: she rests).
- **Rules:**
  - Stamina is ten olives. Heavy work (clearing a piece of rubble) costs 1 olive (built); a day's six piles (three at the door, three inside) leave half an olive after the bread, so on Day 1 she needs to eat again if she clears more; walking and talking are free.
  - Food restores 2 to 4 olives (bread, dates, a bowl at the give-out). Sleep restores the rest.
  - At 0 she sits for a moment ("A moment.") and heavy work waits. She can still walk, talk and trade.
  - There are no timers, no hunger damage and no lost progress.
  - Day 1 teaches it through the story. Nour starts the day hungry (2 of 10, a fifth) with no meter on screen. In the tent her mother passes her bread (it flies from her hands to Nour's, as the newspaper did), Nour eats it by herself, chewing for a few seconds with the bread in her hand, and the olives appear, at a fifth, as the bread is passed, and fill to 65% (six and a half olives, never full) while she eats. Later: the third rubble tires her; a neighbour shares food; the give-out gives a bowl and a bag for home.
- **Inputs and actions used:** eating (A on food), heavy work.
- **Data needed:** `stamina` (0 to 10).
- **Edge cases:** food is always available on Day 1 (the give-out stays open to dusk, a neighbour can carry the bag home); stamina is refilled by sleep.
- **Definition of done:** she eats the bread in the tent and watches the olives fill; she tires at the ruin, eats, and carries food home by night.
- **Out of scope:** hunger over days, cooking, food spoiling.

## Assets and engine actions needed
Icon `olive` exists in pixel-sprites. Meter drawn in the page's paper style.
