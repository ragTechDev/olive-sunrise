---
id: I-003
type: idea
status: idea
kind: mission
day: any
added: "2026-12-15"
---

# Olive-farming arc: back to the grove for the harvest

> Not placed in a chapter yet; fields marked `?` are still open. The farm loop is modelled on planting and tending trees in Stardew Valley: plant, tend, wait, harvest, process. It grows out of the Chapter 1 orchard beginning (the surviving olive tree and the farmer's saplings).

## The idea
Nour comes across the farmer, who has not harvested his olive grove for years, and cannot do it alone. She helps him go back: first she clears and checks the way in (safe paths are marked, never a horror), then they harvest what the old trees still give. A harvest needs hands, so she recruits neighbours with enough hearts, and the more people help, the faster the day's picking goes. Afterwards she helps plant new saplings, water them and tend the orchard, season after season. The olives can be sold, made into food, or pressed into olive oil.

## The loop (Stardew-style)
1. **Meet the farmer.** He is stubborn about his grove and says it is not worth it; the grove tells another story `?`.
2. **Reach the grove.** Rubble or branches cleared, the way marked safe. The farmer's knowledge (soil, pruning, grafting) is what he teaches her.
3. **Harvest.** Each ripe tree is picked by hand (A on a tree, one stamina olive per tree or per few `?`). Baskets fill; the day's harvest is capped by the number of hands.
4. **Recruit.** At a set number of hearts a neighbour joins the picking crew. Helpers go to trees by themselves (people walking to a work spot, like the neighbours' strolling).
5. **Plant.** Saplings from the farmer are planted in rows; each sapling shows its growth stage on the map (sapling, young tree, mature tree). Trees take a long time to bear fruit, so planting is for the later harvest.
6. **Tend.** Water and prune (a small repeated care that the farmer shows her). Skipping a day only delays growth; nothing dies (pillar 5).
7. **Use the harvest:**
   - **Sell:** to a neighbour or a stall, for coins on the phone (see `docs/systems/items-trade.md` and `money.md`).
   - **Cook:** olives into recipes (bread and olives, a dish for the family), which restore stamina and feed the shelter's table `?`.
   - **Press into oil:** at a press. A press is itself something to find, fix or build `?`, and a good place for a neighbour to help. Oil keeps longer than fresh olives (see `docs/systems/food-storage.md`).

## Why it is good for this game
- **Hope through small, visible repair (pillar 1):** an empty field becomes rows of young trees, and each stage shows.
- **Community over lone hero (pillar 2):** the farmer teaches, neighbours pick and press, and the harvest is shared.
- **Truth woven in softly (pillar 4):** [A4](A4-olive-trees.md) unlocks as the first tree is planted, through the farmer's own remark about the groves lost.
- **Cozy rhythm (pillar 5):** no timer threatens loss, and nothing in the grove dies from neglect.
- The olive tree is the game's central motif, so this arc is its payoff.

## What it needs
- **Entry conditions:** she has met the farmer and the surviving tree is found (Chapter 1's fourth stretch) `?`.
- **People:** the farmer (exists as a role), neighbours as pickers, someone who can make or fix a press `?` (the brick maker, if the house arc came first?), and a buyer or stall.
- **Places:** the grove (new `?`), a press (a place or an object), and the farmer's home.
- **Systems:** stamina (exists; olives as a food item and olives as the meter must stay distinct in the words and the HUD), items and trade (exist), hearts (exist, a threshold use), the calendar and growth stages (seasons are out of scope until planned, so this needs a decision `?`), food storage (oil and olives keep longer).
- **Almanac:** [A4](A4-olive-trees.md) and later entries (how olive oil is made, slow growth) `?`.
- **Open questions:**
  - Seasons: does the grove run on real seasons (a harvest window once a year), or on a simpler "trees ripen after N days" so it fits a cozy loop?
  - How long does a sapling take to bear fruit, and how does the game stay short-looped while the trees are slow?
  - How do the helper numbers and the harvest cap stay a pleasure, not a puzzle?
  - Does selling olives clash with the family needing the food `?`

## Assets and engine actions needed
- **Art (pixel-sprites):** an olive tree in four stages (sapling, young, mature, fruiting), a picking basket, a crate, a press, jars and a bottle of oil, an olive icon variant for harvested olives (the stamina icon `olive` exists). Mark each *exists*, *new for the kit* or *game-only* `?`.
- **Engine actions (pixel-engine):** a growth stage that changes an object over time `?`; people walking to a tree and picking (exists as strolling poses; a picking pose `?`).
- **Game code:** growth and harvest rules, crew and rate, the press and recipes, and saves (bump `SAVE_VERSION`).
- **Anything that should live in pixel-kit instead of here:** crop and tree growth stages, if another game could use them (kit-first).

## Sources or inspiration
- Planting and tending trees and crops in Stardew Valley (growth stages, daily tending, harvest).
- The public report linked from [A4](A4-olive-trees.md) on the loss of olive trees and presses. Details are changed and the characters are invented.

## Decision
Not discussed yet.
