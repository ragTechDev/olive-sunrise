---
id: S-items-trade
type: system
status: built
code: src/systems/items/, src/systems/trade/
---

# System: Items and trade

- **Where:** (`src/systems/items/`, `src/systems/trade/`).
- **Player-facing goal (one sentence):** What Nour finds in the rubble has value: neighbours will swap it for food and other things.
- **Pillars served:** 1 (her pockets fill; trades change what she carries); 2 (a neighbour makes the offer and says what they need); 4 (what things are worth is learned from the neighbour, not a tooltip).
- **Rules:**
  - Her pockets hold items with counts: scrap (copper, tin), bread, dates and the family's food bag. 
  - **Holding is not keeping.** A thing she picks up (cardboard, the pencil, a flatbread, the food bag) is *in her hands*, shown in her hand (several overlap in a small fan). E on the keyboard, or B on the pad, keeps what she holds in her pockets; a small + with the thing's picture floats over her head. With empty hands B still runs. The first time she holds something, a tip says how to keep it. Scrap and rewards go straight to her pockets.
  - **Her pockets hold five things** (she has no bag yet; a rucksack, later, will hold more). If they are full, what does not fit stays in her hands with a small gloom mark; nothing is lost. The food bag is hand-only.
  - **The pockets panel** (I, or a tap on the row of things at the top left) lists what she keeps, then what she holds; A takes a thing out into her hands or puts it back; B shuts it.
  - **The inventory panel** is a pixel-game frame with olive sprigs at two corners: five square slots for her pockets and five for her hands, empty frames where nothing is, and a line each for the keyboard (arrows or WASD move; Space or Z take out or put back; I, X or Esc close) and the pad.
  - **Huda looks at her hands:** whatever Nour holds when she speaks to Huda is what she gives, with no choosing. If the cardboard and pencil are still in her pockets, Huda says how to open them (I, or tap the row) and take them into her hands; if the count is wrong, Huda says what she sees and what is missing, and that some are still in the pockets.
  - Rubble drops scrap by the number of the pile (Day 1: none, copper, tin, none, copper, copper). The food bag from the give-out is carried to the family tent.
  - Built on Day 1: Maryam swaps any two pieces of scrap for a flatbread, which Nour eats there (40% stamina, never past 80%) or keeps in her pockets for the family; Mazen pays 2 digital coins for a piece of copper, and only when the phone is in her hand and charged (otherwise he tells her to bring it). A trade earns the neighbour a little trust. Not built yet: the treat for Lina, and the food bag.
  - A trade is a dialogue choice with a neighbour, with a fixed offer: scrap for flatbread (Maryam, cash or barter), copper for digital coins (Mazen, see [S-money](money.md)). Each neighbour takes cash, digital coins or both; barter always works.
  - A neighbour can say no and say why, and the answer never blocks the quest chain.
- **Inputs and actions used:** A on a neighbour; picking a choice.
- **Data needed:** `items` (counts by id).
- **Edge cases:** she can sell nothing and still finish Day 1 (the give-out feeds her family); her pockets have five slots, and full pockets never block a quest (things wait in her hands).
- **Definition of done:** she collects scrap, swaps some for bread, and sells copper for coins.
- **Materials are not pockets.** Bricks, glass, beams and the other building materials go to a stockpile on the map, not into her pockets, so the five-slot limit never stops clearing: [S-building](building.md).
- **Out of scope:** haggling, shops, crafting, Keeping food at home for days (and it spoiling) is a later system: [S-food-storage](food-storage.md).

## Assets and engine actions needed
Icons `basket`, `brick`, `jar` and `money` exist in pixel-sprites; scrap needs an item picture (a kit request if the existing rubble art will not do).

## Finds, the box and what things are
- What comes out of rubble flies up into Nour's hands, a mark and a few words in her own box say what it is, and it stays in her hands until she keeps it (pockets hold five things). Full pockets: she tells herself, and the box in the family tent takes more.
- The box (the tent's, A at it): puts away what she holds (not the family's bag) and, with empty hands, gives it back. She cannot lie down with her arms full.
- The pockets panel says what the thing under the cursor is.
