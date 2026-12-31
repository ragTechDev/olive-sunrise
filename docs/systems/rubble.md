---
id: S-rubble
type: system
status: candidate
---

# System: Rubble (clearing and what it gives)

> Working numbers throughout; tune in play. Related: [S-items-trade](items-trade.md), [S-wishlist](wishlist.md), [S-stamina](stamina.md), [P-fig-lane](../world/places/fig-lane.md).

- **Player-facing goal (one sentence):** Clearing the street piece by piece is Nour's steady way to earn, and the street visibly becomes a street again.
- **Pillars served:** 1 (every cleared pile changes the map); 2 (neighbours ask, share and open the deeper work); 3 (the rubble is context, not spectacle); 5 (no timer, nothing regrows to spite her).
- **Rules:**
  - **Many piles.** Fig Lane is a large map with dozens of piles, in zones that open as the street is cleared.
  - **Two tiers.** *Surface piles* take 10% stamina and 0.75 of an hour, and give scrap. *Deep piles* take more (20% stamina, a neighbour's tool or help) and give better finds: bricks to press, glass, beams, a door frame. These building materials are sorted onto a stack at the lot, not into her pockets ([S-building](building.md)).
  - **A drop table, not a fixed order.** What a pile gives is drawn from a small weighted table for its tier. The draw is seeded by the pile's place, so a saved game reloads the same piles. The first pile always drops something, so the player learns that piles pay.
  - **Neighbours' piles are asked for.** Nour does not clear someone's pile unasked ("Somebody's door is under there"). The neighbour asks for help or agrees; they keep a share of what comes out and Nour keeps the rest, and the neighbour gains a heart ([S-relationships](relationships.md)).
  - **Rubble is finite, and the supply is large.** A cleared pile stays cleared. Income is sustained by the size of the street and by later income (remote gigs once the laptop works), never by regrowth. A story event (rain, a wall) may add a few piles, never as a punishment.
  - **Stamina is the throttle.** Food from trade refills her stamina, so rubble to scrap to bread to more rubble is a small loop; tune so a day's work comfortably feeds the family and leaves a little over.
  - **Safe zones.** Some patches are fenced with cleared-zone markers and are never entered; they open through the story.
- **Inputs and actions used:** A on a pile; A on a neighbour to agree to help.
- **Data needed:** pile positions and tier, a seed per pile, a cleared flag per pile, the neighbour who owns it.
- **Edge cases:** full pockets leave the find in her hands and never block the work; a tired Nour sits for a moment and the pile waits; no pile is needed for any quest after the first six.
- **Definition of done:** she clears piles across the lane, earns scrap and finds, shares with a neighbour, and sees a block of the street change.
- **Out of scope:** regrowing rubble, tools as a separate upgrade tree, soil digging (see [I-001](../ideas/I-001-house-building.md)).

## Working numbers
| What | Number |
|---|---|
| Surface pile | 10% stamina, 0.75 hour, 1 to 2 scrap |
| Deep pile | 20% stamina, 1.5 hours, one or two of: bricks to press, glass, a beam, a door frame |
| A neighbour's share | about a third, plus a heart |
| Piles on the map | about 40 surface, 12 deep |

## Build status
- [x] Clearing a pile, with scrap by pile number (her own six piles)
- [ ] The larger Fig Lane map
- [ ] A drop table seeded per pile
- [ ] Deep piles and their finds
- [ ] Neighbours' piles with the share and the heart
- [ ] Marked safe zones
