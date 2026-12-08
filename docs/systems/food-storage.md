---
id: S-food-storage
type: system
status: idea
---

# System: Storing food at home

> A note for a later build, not in Day 1. Written down now so the Day 1 food, bag and give-out work does not make it harder.

- **Where:** (`src/systems/food-storage/`, later), with the words co-written.
- **Player-facing goal (one sentence):** The family can keep food at home for a few days, so the days between the shelter's give-outs are covered, but food does not keep for ever.
- **Pillars served:** 1 (the shelf in the tent visibly fills, and a spoiling item visibly changes); 2 (the family decides what to eat and keep, and teaches what keeps; Nour does not feed everyone alone); 5 (a setback is gentle: nothing harms anyone, and spoiled food is only lost, never a punishment).
- **Rules (working numbers to tune in play):**
  - A place to keep food in the family tent: a shelf or a crate, with room for a limited number of items.
  - Each food has a number of days it stays good: for example flour, rice, lentils and tins about a week or more; bread two or three days; fresh vegetables and cooked food a day or two; dates and olives longer.
  - Each stored item shows how many days are left (a small number or a colour that fades), and the family says so ("The bread will not see Thursday").
  - Past its last day a food is inedible: it is shown spoiled and can no longer be eaten. It can be cleared from the shelf, and later given to the soil or the animals for the orchard (a small hope, not a lecture).
  - Eating the oldest food first is the sensible habit; the family reminds her once.
  - What she carries home from a give-out (the family bag) goes on the shelf; what the family needs each day comes off it.
  - Food on the shelf is days of safety: the player learns to plan round the shelter's days (see [S-shelter-aid](shelter-aid.md)).
- **Inputs and actions used:** A at the shelf to put food away or take it out; the day clock (each new morning ages the food by a day).
- **Data needed:** a list of stored items, each with its kind, how many were stored and the day it was stored; a fixed shelf capacity.
- **Edge cases:** an empty shelf is not a failure, only a day with less; food she is carrying never spoils; spoilage happens only when a new day starts, never while she is playing; nothing spoils on Day 1.
- **Definition of done:** a full week where she stores food, sees the days count down, eats the old before the new, and finds a spoiled item once and understands why.
- **Out of scope:** cooking, recipes, cold storage (a later solar fridge could be a tech tree item), trading spoiled food, and hunger over days (see [S-stamina](stamina.md)).

## Assets and engine actions needed
Objects: a shelf or crate for the tent, food items with a spoiled look (a kit request if the existing food objects have no spoiled variant). Icons for days left. A weekday name for each day in the day clock.
