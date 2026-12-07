---
id: P-world-map
type: place
status: idea
---

# Place: the world map (proposal)

> A proposal, not canon. The unlock keys and which ways they open are working names to iterate on.

- **What it was before, and what it is now:** the committee's map Huda gives: the whole neighbourhood from above, Tent City and Fig Lane (the old house's street) in the middle, the school, market and orchard around them, the sea down the east side.
- **Who passes through it, and when:** Nour, from Day 1. Huda's committee marks the safe ways.
- **Objects on the ground that tell a story:** a lit lantern at the middle of every way the committee has marked safe; rubble, sticks and a jerrycan across the ways that are not; a washed-out bridge over the stream; burnt olive stumps standing in their rows; the market's stalls in two rows with a crate and a jar left on them.
- **Colours and feel:** one connected world. A place is never locked on its own: it is open when a chain of open ways leads to it. Open ways are solid and lit; locked ways are dashed and broken, with a cross where they are shut, and the land round them stays plainly visible, with no fog.
- **What the player can clear, fix or plant here:** each way opens when its key is earned.
- **Layout sketch:** the house is in the far west and Tent City by the sea, with twenty tiles of what was a street between them: the first way winds through it and meets a crossroads halfway. Tent City is a walk from home, on purpose. North: the well, then the school (west) and the market (east). East: the coast, with a beach, rocks and two piers, one broken. South: the stream with its washed-out bridge, then the orchard, joined to the shore by a path along the water. The ways make loops, not a line.
- **Memory attached to it:** the ways were all walked once; the committee is walking them again.
- **Chapters it appears in:** Chapter 1 (Day 1: only house to camp is safe).

## Unlock keys (working names)

| Key | Opens | Possible milestone |
|---|---|---|
| `start` | house to crossroads, crossroads to camp | Huda gives the map (after the kettle and battery favours) |
| `school` | house to school, school to well | Salma's arc begins |
| `market` | crossroads to well, well to market, market to shore | bricks sold or traded |
| `water` | camp to shore | the still works |
| `orchard` | crossroads over the bridge to the orchard, shore path to the orchard | the olive tree is tended |

The keys live in `src/places/world-map/routes.ts`; the story earns one with `story.unlock(key)`.
