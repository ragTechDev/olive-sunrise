---
id: S-money
type: system
status: built
---

# System: Money (cash and digital coins)

- **Where:** (`src/story/money.ts`, with the phone's wallet in `src/story/phone.ts`).
- **Player-facing goal (one sentence):** Nour pays and gets paid in two kinds of money, scarce paper and plentiful digital coins, and learns which one a neighbour can take.
- **Pillars served:** 1 (the purse or the phone's coin count changes at every sale); 2 (a neighbour names the price and says how they like to be paid); 4 (why the camp uses both is told through details, such as worn notes, never a lecture); 5 (nothing is stolen or lost, a flat phone only waits).
- **The two kinds:**
  - **Cash (paper and coin):** scarce. Paper money has worn out over the years, so few notes are left and few new ones come in. It is in Nour's pocket: no phone, no power, always accepted. It is shown as a small purse count.
  - **Digital coins:** plentiful. Sales and (from Day 2) remote gigs pay them. They live in the phone's wallet, and can only be paid or received while Nour holds her phone with a charge above 0 (see [S-phone](phone.md)). They are shown on the phone panel.
- **Rules:**
  - Both are accepted by the camp. A price is one number, the same in cash and in coins (no exchange rate).
  - At a trade Nour chooses how to pay or be paid: cash, phone or barter (see [S-items-trade](items-trade.md)). A choice she cannot make is shown but unavailable, with the reason in Nour's own words ("My phone is flat." / "I have no notes left.").
  - Each neighbour or stall has a way they take: both, cash only (no phone or power, like the oven and the small stalls), or digital only (anything that comes from outside the camp, such as parts bought online). This is what makes scarce paper matter: some things cannot be bought without it.
  - Barter always works as the third way, so no sale blocks the quest chain.
  - A flat phone freezes the digital wallet: nothing is lost, it waits for a charge at Mazen's station. That is the reason to charge, not a penalty.
  - Cash cannot be stolen, spoiled or lost, and never loses value. Its pressure is that there is little of it.
  - **Exchange (later):** a neighbour (Maryam, say) changes digital coins into paper at a poor rate, because paper is scarce. It is a choice, never a loss.
  - The first purse is a few notes from the family tin (working number: 3), which her mother presses into her hand. The purse appears on screen then. The wallet on the phone starts at 0 when Mazen gives the phone back; the first sale is copper scrap to Mazen, paid in digital coins.
- **Teaching order (one idea at a time):** cash first, in the tent, since everyone understands it; digital money at the station, when the phone comes back; the choice of how to pay at the first trade; "some places take only one kind" at the second.
- **Inputs and actions used:** a pay-or-be-paid choice in a trade dialogue.
- **Data needed:** `cash` and `coins` (counts) in the story state; the rules (`pay`, `earn`, `cannotPay`) are in `src/story/phone.ts`.
- **Built so far:** the notes from the family tin, the purse, the phone's wallet, and the rules for paying and being paid with each. The first sale itself comes with trade (see [S-items-trade](items-trade.md)).
- **Edge cases:** the phone left on the station cannot pay (she can still barter or use cash); zero cash and a flat phone is never a dead end on Day 1 (the give-out feeds the family and barter still works); prices are whole numbers.
- **Definition of done:** on Day 1 she is given notes, sees the purse, collects the phone, sells scrap for coins, and once cannot pay with the phone because it is flat (or at a cash-only place) and finds another way.
- **Out of scope:** prices that move, exchange rates between the two, loans, banks, theft, remote gigs (Day 2), worn notes as a separate item.

## Working numbers (to tune in play)
| What | Number |
|---|---|
| Starting cash | 3 notes |
| Phone wallet at the start | 0 coins |
| Copper scrap sold to Mazen (digital) | 2 coins a piece |
| A small treat for Lina (cash only) | 1 note |
| Flatbread from Maryam (cash or barter) | 1 note, or a piece of scrap |

## Assets and engine actions needed
Icon `money` exists in pixel-sprites; a purse icon would be a kit request (use `money` with a count until then). The phone icon is already requested in [S-phone](phone.md).
