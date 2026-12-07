/** Where Huda and Nour sit to copy the map: side by side behind Huda's table, facing the front of the room, in tiles. */
export const COPY_SEATS = {
    huda: { x: 1, y: 2 },
    nour: { x: 2, y: 2 }
} as const;
/** Pixels the two sit below the top of their tile, so they are close up to the table's edge with no gap to move in. */
export const COPY_SEAT_DROP = 7;
/** The open tile in front of the seats that Nour goes by, so she reaches hers round the end of the table. */
export const COPY_WAY = { x: 3, y: 2 } as const;
