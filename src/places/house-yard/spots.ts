/** A house on the street: where its box stands (5x5 tiles, the door at the foot of the middle), its door's colour and the piles of rubble about it. */
export interface HouseSpot {
    readonly id: string;
    /** Top-left tile of the house's box. */
    readonly x: number;
    readonly y: number;
    readonly doorColor: "green" | "red" | "blue" | "yellow";
    /** Whether this is Nour's own house. */
    readonly mine: boolean;
    /** Each pile's top-left tile (a pile is 2x2 tiles). */
    readonly piles: readonly (readonly [number, number])[];
}

/** Fig Lane, from the west: four ruined houses. The third, with the blue door and the olive stump at its corner, is Nour's. */
export const HOUSES: readonly HouseSpot[] = [
    {
        id: "green",
        x: 1,
        y: 1,
        doorColor: "green",
        mine: false,
        piles: [
            [2, 7],
            [4, 10]
        ]
    },
    {
        id: "bakery",
        x: 7,
        y: 1,
        doorColor: "red",
        mine: false,
        piles: [
            [7, 7],
            [8, 10]
        ]
    },
    {
        id: "home",
        x: 13,
        y: 1,
        doorColor: "blue",
        mine: true,
        // Three piles heaped against the door, sides first, then the one wedged in the doorway itself, which is the last to come away.
        piles: [
            [13, 6],
            [17, 6],
            [15, 6]
        ]
    },
    {
        id: "yellow",
        x: 19,
        y: 1,
        doorColor: "yellow",
        mine: false,
        piles: [
            [20, 7],
            [21, 10]
        ]
    }
];

/**
 * The three piles heaped against her door: two at its sides and the one wedged in the doorway, at (15, 6), the door's only step. Unlike
 * other piles, which can be walked behind, these are solid all through, and the one in the doorway cannot be moved until the sides are
 * clear. So until all three are cleared there is no way to the door.
 */
export const FRONT_PILES: readonly (readonly [number, number])[] = [
    [13, 6],
    [17, 6],
    [15, 6]
];
/** The pile in the doorway: the last of the three. */
export const DOOR_PILE = [15, 6] as const;
/** Her door, at the foot of the middle of her house, and the step in front of it where she stands to go in and comes out again. */
export const HOME_DOOR = { x: 15, y: 5 } as const;
export const DOOR_STEP = { x: 15, y: 6 } as const;

/** The index of Nour's own house in `HOUSES`. */
export const HOME = HOUSES.findIndex((h) => h.mine);

/** Every pile of rubble on the street. */
export const PILES: readonly (readonly [number, number])[] = HOUSES.flatMap((h) => h.piles);

/** The piles that are Nour's: the ones about her own house. */
export const HER_PILES: readonly (readonly [number, number])[] = HOUSES[HOME]!.piles;

/** The house, if any, whose box covers a tile. */
export const houseAt = (tx: number, ty: number): number => HOUSES.findIndex((h) => tx >= h.x && tx < h.x + 5 && ty >= h.y && ty < h.y + 5);

/** Whether the pile whose top-left tile is here is one of hers. */
export const isHerPile = (x: number, y: number): boolean => HER_PILES.some(([px, py]) => px === x && py === y);

/** Where the neat heap of cleared rubble grows, by her house's side: one piece for each of her piles cleared. */
export const HEAP = { x: 18, y: 5 } as const;

/** Salma's door: the yellow house's, at the east end of the lane. She comes out of it and goes back in. The tile of the door. */
export const SALMA_DOOR = { x: 21, y: 5 } as const;
/** Where Nour appears when the map takes her to Fig Lane: a tile of the street, with the houses ahead. */
export const YARD_SPAWN = { x: 9, y: 13, facing: "up" } as const;
