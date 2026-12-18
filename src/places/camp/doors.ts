/** Where Nour appears in the camp when the map takes her back: by her family's tent. */
export const CAMP_SPAWN = { x: 6, y: 8, facing: "down" } as const;

/**
 * The tents Nour can go into: the tent's own tile (`tent`, as it is placed in `TENTS`), the room it leads to, and the tile in front of
 * the door where she comes out again. The kit makes the foot of a tent's doorway the way in (`queryCell(...).door`), so nothing else is
 * needed to walk in.
 */
export const DOORS = [
    { tent: { x: 4, y: 5 }, tile: { x: 6, y: 7 }, to: "tent" },
    { tent: { x: 12, y: 9 }, tile: { x: 14, y: 11 }, to: "blue" },
    // The classroom: a long tent with a doorway one tile wide, between the stools.
    { tent: { x: 21, y: 1 }, tile: { x: 23, y: 4 }, to: "school" },
    // The medical tent: white, south-west of the give-out, among the olives.
    { tent: { x: 19, y: 26 }, tile: { x: 21, y: 28 }, to: "medical" }
] as const;
