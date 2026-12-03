import { defineMap, townTileset, type ObjectId, type PlacedObject, type PlacedTent } from "@ragtechdev/pixel-sprites";

const at = (id: ObjectId, ...spots: [number, number][]): PlacedObject[] => spots.map(([x, y]) => ({ id, x, y }));

/** Where the six piles of rubble stand, as the tile of each one's top-left corner (a pile is 2x2 tiles). */
export const PILES: readonly (readonly [number, number])[] = [[14, 4], [16, 6], [10, 10], [16, 10], [4, 12], [12, 14]];
/** Where the sorted heap of cleared rubble grows, by the courtyard's far wall: one piece for each pile cleared. */
export const HEAP = { x: 18, y: 5 } as const;

// The old house's yard, at sunrise, after the war: scorched earth (`N`) and bare path (`p`), with no grass and no trees. Terrain is one character per
// 2x2-tile block, and objects go on top in tile coordinates. Up the page is the neighbour's yard, behind a fence; the six piles of rubble
// are the thing to clear. Green comes back later in the game. The camp is another world (`campRows`): the way between them is the map.
export const courtyardRows = [
    "NNNNNNNNNN",
    "NNNNNNNNNN",
    "NNppppppNN",
    "NppppppppN",
    "NppppppppN",
    "NNpppppppN",
    "NNppppppNN",
    "NNpppppNNN"
] as const;

/** The tented camp: bare earth with a wide beaten path through it. */
export const campRows = [
    "NNNNNNNNNN",
    "NNNNNNNNNN",
    "NNNNNNNNNN",
    "NppppppppN",
    "NppppppppN",
    "NppppppppN",
    "NNppppppNN",
    "NNNNNNNNNN"
] as const;

/** The palette the whole game is drawn in: the kit's `ash` look for a city after a war, with no living green. */
export const THEME = "ash";

/** The camp: Nour's family tent (plain canvas) among tents of every colour, so the blue one has to be looked for. */
export const TENTS: PlacedTent[] = [
    { config: { style: "ridge", size: 4 }, x: 4, y: 5 },
    { config: { style: "dome", size: 4, color: "blue" }, x: 12, y: 9 },
    { config: { style: "lean", size: 4, color: "red" }, x: 10, y: 2 },
    { config: { style: "dome", size: 4, color: "yellow" }, x: 16, y: 5 },
    { config: { style: "ridge", size: 4, color: "green" }, x: 2, y: 11 },
    { config: { style: "dome", size: 4, color: "orange" }, x: 8, y: 12 },
    { config: { style: "ridge", size: 4, color: "purple" }, x: 16, y: 12 },
    { config: { style: "lean", size: 4, color: "teal" }, x: 1, y: 2 }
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
        // A ruined house beside it, up in the corner: roof fallen in, walls cracked.
        [{ config: { damage: "ruin", width: 6, storeys: 1 }, x: 1, y: 0 }]
    );

/** The camp: its tents (with the doors Nour can go into) and nothing else, for the people to walk between. */
export const camp = () => defineMap(townTileset, campRows, [], [], TENTS);

/** Where Salma stands, in tiles: in the next yard, behind the fence. */
export const SALMA = { x: 14, y: 2 } as const;
/** Where Nour appears when the map takes her to her house: a tile of the old yard, with the ruin around her. */
export const YARD_SPAWN = { x: 12, y: 9, facing: "right" } as const;

/** Where Nour appears in the camp when the map takes her back: by her family's tent. */
export const CAMP_SPAWN = { x: 6, y: 8, facing: "down" } as const;

/** The tents Nour can go into: the tile at the foot of the tent's door (where she steps to enter) and the room it leads to. */
export const DOORS = [
    { tile: { x: 6, y: 7 }, to: "tent" },
    { tile: { x: 14, y: 11 }, to: "blue" }
] as const;

/**
 * The inside of a tent, which is the same room for every tent: small, 8 by 6 tiles, because a tent is not big. Bare earth underfoot; the tarp of
 * the walls and roof is drawn over it (`drawTarp` in game.ts), with a gap in the near wall for the way out. Measurements in pixels.
 */
export const ROOM = { width: 128, height: 96, wall: 28, side: 9, gapFrom: 48, gapTo: 80 } as const;
/** Where Nour appears just inside a tent door, and where she starts the day. */
export const ROOM_ENTRY = { x: 56, y: 74 } as const;
export const TENT_START = { x: 32, y: 48 } as const;

/** The family tent: a shelf, a box or two, a kettle and a sleeping mat. */
export const tentInterior = defineMap(townTileset, ["NNNN", "NNNN", "NNNN"], [
    ...at("wall_shelf", [2, 1]),
    ...at("box", [6, 1], [1, 4]),
    ...at("kettle", [1, 2]),
    ...at("rug", [5, 3])
]);

/** Huda's tent: a table with a laptop under the shelf, boxes, and a mat folded away. */
export const blueInterior = defineMap(townTileset, ["NNNN", "NNNN", "NNNN"], [
    ...at("wall_shelf", [5, 1]),
    ...at("market_table", [1, 2]),
    ...at("box", [6, 3], [6, 4]),
    ...at("rug", [3, 4])
]);

/** The father's walk, in pixels of the tent: in through the gap, across to Nour's mother and up to her, where he stops facing her. */
export const FATHER_STARTS: { x: number; y: number } = { x: 56, y: 6 * 16 };
export const FATHER_PATH: readonly { readonly x: number; readonly y: number }[] = [{ x: 56, y: 4 * 16 + 4 }, { x: 48, y: 4 * 16 + 4 }, { x: 48, y: 3 * 16 + 2 }];

/**
 * The map Huda gives: a big world built from the kit, 64 by 36 tiles, drawn at 8 pixels a tile (`toMapVariant` with `size: 8`) so the buildings stay
 * small. The old house is on the left, marked by a small ruined house, and the camp on the right, marked by a small tent. Everything else is
 * still locked, and the sheet fogs it over.
 */
export const overviewMap = defineMap(
    townTileset,
    [
        "NNNNNNNNNNNppppppppppNNNNswwwwww",
        "NNNNNNNNNNNppppppppppNNNNswwwwww",
        "NNNNNNNNNNNppppppppppNNNNswwwwww",
        "NNNNNNNNNNNppppppppppNNNNswwwwww",
        "NNNNNNNNNNNppppppppppNNNNswwwwww",
        "NNNNNNNNNNNNNNNNpNNNNNNNNswwwwww",
        "NNNNNNNNNNNNNNNNpNNNNNNNNswwwwww",
        "NNNNNNNNNNNNNNNNpNNNNNNNNswwwwww",
        "NNNNpppppppppppppppppppppswwwwww",
        "NNNNpppppppppppppppppppppswwwwww",
        "NNNNpppppppppppppppppppppswwwwww",
        "NNNNpppppppppppppppppppppswwwwww",
        "NNNNpNNNNNNNNNNNNNNNNNNNNswwwwww",
        "NNNNpNNNNNNNNNNNNNNNNNNNNswwwwww",
        "NNNNpNNNNNNNNNNNNNNNNNNNNswwwwww",
        "NNNNpNNNNNNNNNNNNNNNNNNNNswwwwww",
        "NNNNNNNNNNNNNNNNNNNNNNNNNswwwwww",
        "NNNNNNNNNNNNNNNNNNNNNNNNNswwwwww"
    ],
    [
        ...at("rock_pile", [8, 29], [16, 33]),
        ...at("rock", [18, 26], [12, 32], [26, 35], [41, 5]),
        ...at("fence", [5, 17], [6, 17], [7, 17], [8, 17]),
        ...at("box", [36, 26], [44, 19]),
        ...at("market_table", [24, 3], [29, 3], [35, 3]),
        ...at("water_trough", [11, 29])
    ],
    [{ config: { damage: "ruin", width: 8, storeys: 1 }, x: 10, y: 17 }],
    [
        { config: { style: "ridge", size: 3 }, x: 34, y: 19 },
        { config: { style: "dome", size: 3, color: "blue" }, x: 41, y: 23 }
    ]
);

/** A place on the big map, in tiles of `overviewMap`. Only the open ones can be chosen; the rest are locked until the story opens them. */
export interface MapArea {
    readonly id: "house" | "camp" | "school" | "market" | "orchard" | "shore";
    readonly name: string;
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
    readonly open: boolean;
}
export const MAP_AREAS: readonly MapArea[] = [
    { id: "house", name: "Your house", x: 5, y: 14, width: 19, height: 11, open: true },
    { id: "camp", name: "The camp", x: 29, y: 13, width: 19, height: 14, open: true },
    { id: "school", name: "The school", x: 0, y: 0, width: 18, height: 12, open: false },
    { id: "market", name: "The market", x: 21, y: 0, width: 21, height: 9, open: false },
    { id: "orchard", name: "The orchard", x: 0, y: 26, width: 27, height: 10, open: false },
    { id: "shore", name: "The shore", x: 51, y: 0, width: 13, height: 36, open: false }
];
