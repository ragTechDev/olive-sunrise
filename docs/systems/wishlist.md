---
id: S-wishlist
type: system
status: candidate
---

# System: Wishlists (what she is saving for)

> Working numbers throughout; tune in play. Related: [S-rubble](rubble.md), [S-items-trade](items-trade.md), [S-money](money.md), [S-laptop-build](laptop-build.md), [I-001](../ideas/I-001-house-building.md).

- **Player-facing goal (one sentence):** Nour always has something she is saving for: parts for her laptop, and parts for her family's house.
- **Pillars served:** 1 (a ticked part shows on the laptop, the house or the page); 2 (each part has a seller or a maker who names the price); 4 (what things cost is learned from the neighbour, not a tooltip); 5 (no price blocks a quest; barter always works).
- **Rules:**
  - **Two lists, in her notebook.** One page for the laptop and one for the house. Each line is a part, its price, and who sells or makes it. Buying a part ticks the line and puts the part in her hands or at the place it belongs.
  - **The laptop comes first.** It is cheaper and it unlocks remote gigs, which fund the house.
  - **The laptop list:** a battery cell (8 coins, Sami), a screen (a stall or a neighbour), a case or frame (Abu Hani's offer to shape one); the keyboard and the main board she already has. See [S-laptop-build](laptop-build.md).
  - **The house list:** bricks pressed from rubble at the brick maker's machine, a door frame, window glass, roof beams. The list opens when she finds the brick maker (see [I-001](../ideas/I-001-house-building.md)). Bricks are worth more than raw scrap, so the machine is a reason to keep clearing.
  - **Prices are in coins, scrap or both.** Each seller takes cash, digital coins or barter, as in [S-money](money.md). Barter always works.
  - **A seller says what they want today.** Maryam wants tin, a stall wants copper, and so on. Wants change with the story state, never on a timer that threatens loss, so holding stock is a small decision and waiting costs nothing.
  - **The next goal is always visible.** When a line is ticked, the next part is named, so there is always a reason to go on clearing.
- **Inputs and actions used:** A on a seller; a trade choice; the notebook page.
- **Data needed:** the parts and prices, who sells each, which are bought, the seller's current want.
- **Edge cases:** a flat phone or empty purse never blocks a part, because barter works; a part can be bought in any order.
- **Definition of done:** she saves for the battery and buys it, finds the screen and the case, and can see the house list waiting.
- **Out of scope:** haggling, prices that move with the market, selling parts back.

## Working numbers
| Part | Price | Source |
|---|---|---|
| Battery cell | 8 coins | Sami |
| Screen | about 15 coins | a stall or a neighbour |
| Case or frame | about 10 coins, or scrap and a favour | Abu Hani |
| Pressed brick | 1 brick per press; worth more than the scrap it came from | the brick maker's machine |
| House parts | to be set when the house arc is specced | various |

One surface pile is about 2 coins' worth, so the battery is about three or four piles of work and the screen about seven. These are first guesses.

## Build status
- [ ] The notebook page for the laptop list
- [ ] Prices set in `tuning.ts`
- [ ] A seller's "wants" by story state
- [ ] The house list (after the brick maker is found)
