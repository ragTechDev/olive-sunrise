import { defineMap, townTileset, type ObjectId, type PlacedObject, type PlacedTent } from "@ragtechdev/pixel-sprites";

const at = (id: ObjectId, ...spots: [number, number][]): PlacedObject[] => spots.map(([x, y]) => ({ id, x, y }));

/** Where the six piles of rubble stand, as the tile of each one's top-left corner (a pile is 2x2 tiles). */
export const PILES: readonly (readonly [number, number])[] = [[14, 4], [16, 6], [10, 10], [16, 10], [4, 12], [12, 14]];
/** Where the sorted heap of cleared rubble grows, by the courtyard's far wall: one piece for each pile cleared. */
export const HEAP = { x: 18, y: 5 } as const;

// The camp (right) and the old house's yard (left), at sunrise, after the war: scorched earth (`N`) and bare path (`p`), with no grass and no trees. Terrain is one character per
// 2x2-tile block, and objects go on top in tile coordinates. Up the page is the neighbour's yard, behind a fence; the six piles of rubble
// are the thing to clear. Green comes back later in the game.
export const courtyardRows = [
    "NNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNN",
    "NNppppppNNNNNNNNNNNN",
    "NppppppppNNNNNNNNNNN",
    "NppppppppppppppppppN",
    "NNpppppppppppppppppN",
    "NNppppppNNpppppppppN",
    "NNpppppNNNNNNNNNNNNN"
] as const;

/** The palette the whole game is drawn in: the kit's `ash` look for a city after a war, with no living green. */
export const THEME = "ash";

/** The camp: Nour's family tent, the neighbour's blue one and two more. */
export const TENTS: PlacedTent[] = [
    { config: { style: "ridge", size: 4 }, x: 24, y: 5 },
    { config: { style: "dome", size: 4, color: "blue" }, x: 32, y: 9 },
    { config: { style: "ridge", size: 4 }, x: 30, y: 3 },
    { config: { style: "dome", size: 4 }, x: 22, y: 11 }
];

export const courtyard = (rows: readonly string[] = courtyardRows) =>
    defineMap(
        townTileset,
        rows,
        [
            // The fence between the courtyard and the neighbour's yard. Salma is on the far side.
            ...at("fence", [10, 3], [11, 3], [12, 3], [13, 3], [14, 3], [15, 3], [16, 3], [17, 3], [18, 3], [19, 3]),
            // What is left of the house: a cracked solar panel leaning on a box, a dead laptop on the ground and a kettle.
            { id: "solar_panel", x: 8, y: 6, damage: "half" },
            ...at("box", [9, 6]),
            ...at("laptop_off", [2, 7]),
            ...at("kettle", [9, 9]),
            // The rubble: six piles to clear.
            ...PILES.map(([x, y]) => ({ id: "rock_pile" as const, x, y }))
        ],
        [],
        TENTS
    );

/** Where the neighbour with the map stands: outside the blue tent. */
export const HUDA = { x: 34, y: 12 } as const;
/** The old house's yard is everything left of this tile column; walking into it on the way to the house ends the walk. */
export const YARD_EDGE = 18;
/** Where Salma stands, in tiles: in the next yard, behind the fence. */
export const SALMA = { x: 14, y: 2 } as const;
/** Where the hero starts, and the way they face. */
export const START = { x: 26, y: 9, facing: "down" } as const;
