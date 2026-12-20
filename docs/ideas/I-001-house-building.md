---
id: I-001
type: idea
status: idea
kind: mission
day: any
added: "2026-12-15"
---

# House-building arc: rebuilding the old house from its own rubble

> Not placed in a chapter yet; fields marked `?` are still open.

## The idea
Nour rebuilds her family's old house. She first has to find the brick maker, who has a hand-built machine that compresses recycled rubble into interlocking, mortar-free blocks. To make bricks she collects rubble and local soil, brings them to the machine and presses them. She then befriends a lorry owner to carry bricks and materials to the lot. Neighbours from Tent City, once their hearts are high enough, agree to help build, and the more hands there are, the faster the house goes up. She chooses how the house looks. The arc closes when the family moves into the first finished room, not when the whole house is done (the ending is continuation).

## The loop
1. **Find the brick maker.** Neighbours send her on, as in the opening errand. The brick maker is wary of promises at first, and has opinions about how the blocks should be made.
2. **Collect.** Rubble (already in the game) and soil, from places that are safe to dig. Rubble is crushed and sorted at the machine; soil is mixed in with a local binder (see Almanac below).
3. **Press.** At the hand-built machine she presses blocks. Nothing is lost if she stops; a half-finished batch waits.
4. **Carry.** The lorry owner moves blocks and materials. Befriending them is its own small arc (a favour, a repair, a shared meal) `?`.
5. **Ask for help.** At a set number of hearts a neighbour will join the building crew. Each helper adds work done per day. Helpers never get hurt or leave if she fails; fewer helpers only means slower (pillar 5).
6. **Build.** Blocks are laid stage by stage (floor, walls, roof, door), and every stage changes the map.
7. **Choose the look.** She picks the house's colours, door and window shapes and small details from fixed options.
8. **Move in.** The family sleeps in the first room; the tent stays up for those who still need it `?`.

## Why it is good for this game
- **Hope through small, visible repair (pillar 1):** every block pressed, wall raised and roof beam set shows on the map.
- **Community over lone hero (pillar 2):** the brick maker teaches the method, the lorry owner carries, neighbours build with her, and the family decides what the room is for. Nour cannot finish this alone.
- **Truth woven in softly (pillar 4):** the process is based on a real project, and the facts live in the Almanac, not in a lecture.
- **Cozy rhythm (pillar 5):** short loops, no timers, helpers only speed things up.
- The feeling is a quiet, practical homecoming.

## What it needs
- **Entry conditions (not a day):** the three heaps are cleared and she is inside the ruined home; at least one rubble pile is left to use `?`.
- **People:** the brick maker (exists as a role), a lorry owner (new), her family (what the room is for, and the father has opinions), and several Tent City neighbours as the crew. Which neighbours, and how many hearts each needs, is `?` (see `docs/systems/relationships.md`).
- **Places:** the yard and ruined home (exist), the brick maker's workshop (new, `?` where), a soil source (new `?`), and a lorry stop `?`.
- **Systems:** rubble (exists), soil and blocks (new items), stamina (exists), hearts (exists, a new threshold use), trade and the phone (exist; paying the lorry owner `?`), and a new house-stage state with a helper count and a rate of work.
- **Almanac entries:** the real project that inspired this (recycling rubble into interlocking blocks with local soil and locally made binders, pressed by a hand-built machine, with less need for scarce cement). It must be sourced and checked per `docs/almanac/` before it is written, and unlocked through a neighbour or an object (the machine), never a pop-up.
- **Open questions:**
  - How much does each helper speed things up, and is there a cap so the best choice is not always "wait for more hearts"?
  - What does the lorry owner want that is not just money?
  - One room or the whole house? How many stages?
  - Does it come before or after the laptop build and the orchard in the chronology? Undecided.

## Customization
Constrained, per the carried-over rules: fixed palettes (wall, door, shutters, trim) and fixed shapes (windows, door, roof edge, a small front detail such as a planter or an olive-branch carving), no user art. Choices live in game code as fixed names and resolve to tiles and objects `?`. The house's look is also saved (bump `SAVE_VERSION`).

## Assets and engine actions needed
- **Art (pixel-sprites):** an interlocking block and a stack of blocks; a hand-built pressing machine; a lorry; soil piles; wall, roof and door objects in stages, with colour variants for the customization; scaffolding `?`. Check each against the kit and mark *exists in the kit*, *new for the kit* or *game-only* `?`.
- **Engine actions (pixel-engine):** `editMap` to raise walls (exists); an object that animates while it works (the machine) `?`; a lorry that drives in and out `?`; helpers as people walking to a work spot (exists as the neighbours' strolling and `createWanderer`).
- **Game code:** house-stage and helpers state, a rule for the pace of work, the customization choices and save, a spec at `docs/systems/house-building.md` once it is a candidate.
- **Anything that should live in pixel-kit instead of here:** the block, the press and the lorry if another game could reuse them (kit-first).

## Sources or inspiration
- Green Rock, a project in Gaza that recycles the remains of destroyed buildings into interlocking, Lego-like blocks: rubble is crushed and sorted, mixed with local soil and alternative binders developed locally, and pressed with a hand-built machine, so the blocks go together without traditional mortar and with less cement, which is scarce. Public source link to add before the Almanac entry is written `?`.
- The brick maker and lorry owner in the game are invented characters, not portraits of any real person.

## Decision
Not discussed yet. The collect-and-build mechanics (stockpiles, lots, helpers) are specced in [S-building](../systems/building.md); this idea is its first lot.
