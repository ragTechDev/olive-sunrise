---
id: S-laptop-build
type: system
status: specced
code: src/chapters/ch1/opening/ruin/
---

# Feature Spec: Laptop Build

- Player-facing goal: Assemble a working computer from salvaged parts, each tied to a person or place.
- Pillars served: Hope through small repair; Community over lone hero.

## Parts (demo: 5)
| Part | Source | Story hook |
|---|---|---|
| Keyboard | Salma | Her old machine; she wants to learn how it works |
| Screen | Market stall or neighbour | Cracked corner, still readable |
| Main board | Nour's old laptop, found under the last pile of her own rubble (its keyboard is missing, which Salma's fits) | Her own history |
| Battery cells | Solar light from the street | Brick maker's suggestion |
| Case or frame | Salvaged tray or crate | Abu Hani's offer to shape it |

## How it begins
- Salma's keyboard gives Nour the idea; she needs help with the electronics.
- Her laptop is found dead, under the fallen ceiling inside her old house. A good battery cell is 8 coins at Sami's bench, which sets up the missions that earn coins and fetch the other parts.
- The arc starts when she shows the laptop to Sami (Mazen only points the way). Sami teaches; he does not build it for her.

## Rules
- The parts have prices and sellers on her wishlist ([S-wishlist](wishlist.md)); the coins come from clearing rubble ([S-rubble](rubble.md)).
- Parts come from dialogue, trade, or occasional rubble finds.
- Assembly happens at a workbench in a slot screen; any order is allowed.
- A part in the wrong slot simply doesn't fit (no penalty).
- A working build needs all 5 parts plus power from the panel.
- First build is slow (small gig payout); later upgrades raise speed and payout.

## Inputs/actions
- Interact at rubble, at neighbours, at the workbench.

## Data needed
- Part list and owner per part, slot map, build state, power requirement.

## Definition of done
- Player finds or gets 5 parts, assembles them, powers on the machine, and sees the first gig screen.

## Out of scope
- Real hardware accuracy, part durability, repair failures.

## Build status
- [x] Salma's keyboard gives the idea
- [x] The dead laptop found under the last pile (the main board)
- [x] Sami's verdict and the 8-coin battery cell as the goal
- [ ] Earning the coins: errands and selling scrap
- [ ] Screen part (market stall or neighbour)
- [ ] Case or frame part (Abu Hani)
- [ ] Battery cell bought and handed over
- [ ] Workbench and the slot screen
- [ ] Power from the panel, power on, first gig screen
