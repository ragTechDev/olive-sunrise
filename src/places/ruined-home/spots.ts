/** The inside of Nour's old house: one room, 16 by 14 tiles, with the far wall along the top and a doorway in the near wall. */
export const HOME_SIZE = { width: 16, height: 14 } as const;

/** Where she appears when she walks in at the door: just inside the doorway, facing into the room (in pixels). */
export const HOME_ENTRY = { x: 136, y: 160, facing: "up" } as const;

/** The piles of fallen ceiling and wall to clear inside (each 2x2, top-left tile). The last one cleared hides her laptop. */
export const HOME_PILES: readonly (readonly [number, number])[] = [
    [11, 5],
    [2, 8],
    [6, 5]
];

/** Whether the pile whose top-left tile is here is one of the room's. */
export const isHomePile = (x: number, y: number): boolean => HOME_PILES.some(([px, py]) => px === x && py === y);
