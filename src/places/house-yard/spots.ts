/** Where the six piles of rubble stand, as the tile of each one's top-left corner (a pile is 2x2 tiles). */
export const PILES: readonly (readonly [number, number])[] = [
    [14, 4],
    [16, 6],
    [10, 10],
    [16, 10],
    [4, 12],
    [12, 14]
];
/** Where the sorted heap of cleared rubble grows, by the courtyard's far wall: one piece for each pile cleared. */
export const HEAP = { x: 18, y: 5 } as const;

/** Where Salma stands, in tiles: in the next yard, behind the fence. */
export const SALMA = { x: 14, y: 2 } as const;
/** Where Nour appears when the map takes her to her house: a tile of the old yard, with the ruin around her. */
export const YARD_SPAWN = { x: 12, y: 9, facing: "right" } as const;
