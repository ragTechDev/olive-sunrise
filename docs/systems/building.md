---
id: S-building
type: system
status: candidate
---

# System: Building (materials, stockpiles and lots)

> Working numbers throughout; tune in play. Borrows the collect-then-build loop from Littlewood, kept to this street's own facts. Related: [S-rubble](rubble.md), [S-items-trade](items-trade.md), [S-wishlist](wishlist.md), [S-relationships](relationships.md), [I-001](../ideas/I-001-house-building.md).

- **Owner:** story and systems, co-created.
- **Player-facing goal (one sentence):** What Nour clears from the rubble becomes the street again, lot by lot, and the neighbours it belongs to move back in.
- **Pillars served:** 1 (stacks grow, walls rise, the camp thins: all on the map); 2 (a neighbour owns each lot, brings the plan and adds hands); 3 (rubble is material, not spectacle); 4 (what a block is, and how it is made, is learned from the person who makes it); 5 (no cap to run into, no decay, no timer, nothing taken back).
- **Rules:**
  - **Typed materials.** Clearing a pile gives named materials, not only scrap: bricks to press, glass, beams, tile, door frames; later soil and seawater. Which a pile gives comes from its drop table ([S-rubble](rubble.md)).
  - **Materials live in stockpiles, not pockets.** A find is sorted where it comes out: it lands on the stack at the edge of that lot or yard, and the stack grows on the map from one piece to a tidy pile. Her pockets keep only what she would carry (food, the phone, small trade goods, scrap until she trades it). The five-slot limit is unchanged ([S-items-trade](items-trade.md)).
  - **No cap, and nothing to throw away.** A stack holds any number, so she is never stopped mid-clearing. Realism comes from where things are, not from a count: a beam is not in her pocket, it is on the stack.
  - **Moving is community work.** Heavy things travel by neighbours: a wheelbarrow from a neighbour for the lane, and the lorry owner for pressed blocks to a far lot (see [I-001](../ideas/I-001-house-building.md)). A stack in one place can be built from at that place; a neighbour carries it to another, and the offer is theirs to make, never a chore with a fee.
  - **A lot has an owner and a memory.** Fig Lane's ruined buildings are fixed lots, each belonging to a person: her own house, a room, a bench, a bakery. Nour does not place buildings anywhere she likes.
  - **The plan is a remembered sketch.** The owner draws what they remember; it goes into her notebook as a page listing the stages and what each needs. The wishlist ([S-wishlist](wishlist.md)) reads from these pages.
  - **Stages, each visible.** A lot goes through a few stages (clear, floor, walls, roof, door; the number is set per lot). Each stage is paid from the nearest stack and changes the map with `editMap`.
  - **Short of something?** The owner says what is missing and where it might be. It never blocks the quest chain: a lot can wait, and any order of lots is allowed.
  - **Neighbours add hands.** At a set number of hearts a neighbour joins a lot's crew; each helper speeds the stage. No helper is hurt or leaves if she fails; fewer hands only means slower ([S-relationships](relationships.md)).
  - **Moving back.** A finished lot lets its owner leave the tent camp and take up their place there. The camp's tents empty out as the street fills. Nobody is made to wait on the player to be safe or fed: the aid and the camp carry on.
  - **Choices inside a lot.** She picks fixed colours, doors, windows and one small detail (a planter, an olive-branch carving). These are fixed names and palettes only, saved with the game ([I-001](../ideas/I-001-house-building.md), constrained customization).
  - **Tools are lent, not bought.** A neighbour lends a tool at a heart level (a barrow, a pick, a sieve); it widens what she can clear, and nothing is lost if she gives it back.
  - **Progress only adds.** Nothing decays, is stolen or has to be re-earned.
- **Inputs and actions used:** A on a pile, a stack, a lot or a neighbour; the building screen at a lot (pick a stage, see the stack's count); the notebook page.
- **Data needed:** a count per material per stockpile; the stage and helper count per lot; the owner and the page of each lot; which tools are lent; the lot's chosen look. Saved with the game (bump `SAVE_VERSION`).
- **Edge cases:**
  - Full pockets never matter to a material, because it never enters them.
  - A stack of zero shows nothing and says nothing; the owner says what is missing.
  - A lot built out of order, or abandoned half-way, stays as drawn.
  - The first lot (her own house) must be reachable with only what the opening arc gives.
- **Definition of done:** she clears a pile and sees its find land on a stack, builds one lot's stages from that stack with its owner and a helper, sees the street change at each stage, and the owner leaves the camp for it.
- **Out of scope:** free placement of buildings on empty plots, tools as an upgrade tree, decay, weight or stack caps, selling materials back, a lorry's routes (until the house arc).

## Working numbers
| What | Number |
|---|---|
| Stages per lot | 3 to 5 |
| A helper | about +50% to a stage's pace, at most 3 helpers |
| Stack art steps | 1, 5, 15, 40 pieces (picture changes at each) |
| Lots in the chapter | her own house first; two or three more as hearts and stacks allow |

## Assets and engine actions needed
- **Art (pixel-sprites):** one stack picture per material at four sizes (brick, glass, beam, tile, door frame), a wheelbarrow, scaffolding `?`. Check each against the kit: *exists in the kit*, *new for the kit* or *game-only* `?`.
- **Engine actions (pixel-engine):** `editMap` to raise walls (exists); an object that changes picture with a count `?`; helpers walking to a work spot (exists).
- **Game code:** `src/systems/building/` with `rules.ts`, `tuning.ts` and `text.ts` kept apart, state and save, the building screen in `src/ui/`, stack drawing in `src/render/`.
- **Anything that should live in pixel-kit instead of here:** the stack pictures and the wheelbarrow, if another game could reuse them (kit-first).

## Build status
- [ ] Typed finds from a pile's drop table
- [ ] A stockpile and a stack on the map
- [ ] The building screen at a lot
- [ ] Lot stages with `editMap`
- [ ] A neighbour's plan as a notebook page
- [ ] Helpers and their pace
- [ ] An owner moving back from the camp
- [ ] Choices inside a lot, saved
- [ ] Lent tools
