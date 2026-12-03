import { defineMap, townTileset, type ObjectId, type PlacedObject, type PlacedTent } from "@ragtechdev/pixel-sprites";

const at = (id: ObjectId, ...spots: [number, number][]): PlacedObject[] => spots.map(([x, y]) => ({ id, x, y }));

/** One kind of thing, with its choices, on each of the given tiles. */
const put = (id: ObjectId, params: Record<string, string>, ...spots: [number, number][]): PlacedObject[] => spots.map(([x, y]) => ({ id, x, y, params }));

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
            { id: "laptop", x: 2, y: 7, params: { state: "off" } },
            ...at("kettle", [9, 9]),
            // The rubble: six piles to clear.
            ...PILES.map(([x, y]) => ({ id: "rock_pile" as const, x, y }))
        ],
        // A ruined house beside it, up in the corner: roof fallen in, walls cracked.
        [{ config: { damage: "ruin", width: 6, storeys: 1 }, x: 2, y: 1 }]
    );

/** The camp: its tents (with the doors Nour can go into) and nothing else, for the people to walk between. */
export const camp = () =>
    defineMap(
        townTileset,
        campRows,
        [
            // Washing on a line by the yellow tent, which Layla says does not mind.
            ...put("clothesline", { piece: "post_left" }, [16, 9]),
            ...put("clothesline", { piece: "line" }, [17, 9], [18, 9]),
            ...put("clothesline", { piece: "post_right" }, [19, 9]),
            ...put("laundry", { garment: "shirt" }, [17, 9]),
            ...put("laundry", { garment: "dress" }, [18, 9]),
            // Yousef's morning: a stool and a low table with tea, and the brick stove with the pot on it.
            ...at("stool", [8, 10]),
            ...put("camp_table", { style: "folding" }, [10, 10]),
            ...at("cup", [11, 10]),
            ...put("brick_stove", { fire: "dim" }, [7, 9]), // the game plays the fire over it (`fireCycle`), and "dim" is the smallest frame
            ...at("cooking_pot", [8, 9]),
            // Water and fuel by the tents: pails and jugs, a gas cylinder, a sack and a lantern.
            ...at("pail", [3, 7], [15, 13]),
            ...at("water_jug", [6, 11], [15, 14]),
            ...at("jerrycan", [1, 7]),
            ...at("gas_cylinder", [6, 12]),
            ...at("sack", [2, 7]),
            ...put("lantern", { fire: "dim" }, [11, 8]),
            ...at("rain_barrel", [7, 14]),
            // What grows in a camp: a date palm at the edge, a cactus and an oleander in a tin, a succulent by a tent.
            ...put("palm", { species: "date_palm" }, [18, 2]),
            ...put("cactus", { species: "prickly_pear" }, [0, 14]),
            ...put("shrub", { species: "oleander" }, [12, 14]),
            ...put("succulent", { species: "spanish_dagger" }, [6, 14])
        ],
        [],
        TENTS
    );

/** Where Salma stands, in tiles: in the next yard, behind the fence. */
export const SALMA = { x: 14, y: 2 } as const;
/** Where Nour appears when the map takes her to her house: a tile of the old yard, with the ruin around her. */
export const YARD_SPAWN = { x: 12, y: 9, facing: "right" } as const;

/** Where Nour appears in the camp when the map takes her back: by her family's tent. */
export const CAMP_SPAWN = { x: 6, y: 8, facing: "down" } as const;

/**
 * The tents Nour can go into: the tent's own tile (`tent`, as it is placed in `TENTS`), the room it leads to, and the tile in front of the door where
 * she comes out again. The kit makes the foot of a tent's doorway the way in (`queryCell(...).door`), so nothing else is needed to walk in.
 */
export const DOORS = [
    { tent: { x: 4, y: 5 }, tile: { x: 6, y: 7 }, to: "tent" },
    { tent: { x: 12, y: 9 }, tile: { x: 14, y: 11 }, to: "blue" }
] as const;

/**
 * The inside of a tent, which is the same room for every tent: small, 8 by 6 tiles, because a tent is not big. Bare earth underfoot; the tarp of
 * the walls and roof is drawn over it (the kit's `buildTentWalls`, drawn in game.ts), with a gap in the near wall for the way out. Measurements in pixels.
 */
export const ROOM = { width: 128, height: 96, wall: 28, side: 9, gapFrom: 48, gapTo: 80 } as const;
/** Where Nour appears just inside a tent door, and where she starts the day. */
export const ROOM_ENTRY = { x: 56, y: 74 } as const;
export const TENT_START = { x: 72, y: 64 } as const;

/** The family's bed in the tent (the double mattress), in pixels: Nour cannot walk across it. */
export const BED = { x: 16, y: 48, width: 32, height: 32 } as const;

/** The family tent: a shelf, a box or two, a kettle and a sleeping mat. */
export const tentInterior = defineMap(townTileset, ["NNNN", "NNNN", "NNNN"], [
    ...at("wall_shelf", [2, 1]),
    ...at("gas_cylinder", [5, 1]),
    ...at("box", [6, 1]),
    ...at("kettle", [1, 2]),
    ...put("mattress", { size: "double" }, [1, 3]),
    ...at("teapot", [5, 2]),
    ...at("pail", [1, 1]),
    ...at("water_jug", [2, 2]),
    ...put("rug", { pattern: "border", size: "medium" }, [5, 3])
]);

/** Huda's tent: a table with a laptop under the shelf, boxes, and a mat folded away. */
export const blueInterior = defineMap(townTileset, ["NNNN", "NNNN", "NNNN"], [
    ...at("wall_shelf", [5, 1]),
    ...put("lantern", { fire: "dim" }, [4, 1]),
    ...at("market_table", [1, 2]),
    ...put("laptop", { state: "on" }, [3, 2]),
    ...at("tools", [4, 2]),
    ...at("stool", [1, 3]),
    ...at("box", [6, 3], [6, 4]),
    ...at("sack", [5, 3]),
    ...put("rug", { pattern: "stripe", size: "medium" }, [3, 4])
]);

/** The father's walk, in pixels of the tent: in through the gap, across to Nour's mother and up to her, where he stops facing her. */
export const FATHER_STARTS: { x: number; y: number } = { x: 56, y: 6 * 16 };
export const FATHER_PATH: readonly { readonly x: number; readonly y: number }[] = [{ x: 56, y: 4 * 16 + 4 }, { x: 48, y: 4 * 16 + 4 }, { x: 48, y: 3 * 16 + 2 }];

/**
 * The map Huda gives is the real world, seen from above: the camp and the old house are the very maps the game plays on (`camp()` and `courtyard()`),
 * drawn at 8 pixels a tile (`toMapVariant` with `size: 8`) with all their tiles and things, and laid out on a bigger sheet of scorched earth with the
 * sea down the east side. `WORLD` is that sheet's size in tiles; `baseMap` is its ground and `seaMap` the water.
 */
export const WORLD = { width: 64, height: 44 } as const;
export const baseMap = defineMap(townTileset, Array.from({ length: WORLD.height / 2 }, () => "N".repeat(WORLD.width / 2)));
/** Water for the sea, a little bigger than the sheet's east side so only its west shore shows. */
export const SEA = { x: 50, y: -4, width: 20, height: 52 } as const;
export const seaMap = defineMap(townTileset, Array.from({ length: SEA.height / 2 }, () => "w".repeat(SEA.width / 2)));

/** A place on the big map, in tiles of the big sheet (`WORLD`). Only the open ones can be chosen; the rest are locked until the story opens them. */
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
    { id: "house", name: "Your house", x: 3, y: 14, width: 20, height: 16, open: true },
    { id: "camp", name: "The camp", x: 30, y: 13, width: 20, height: 16, open: true },
    { id: "school", name: "The school", x: 0, y: 0, width: 20, height: 12, open: false },
    { id: "market", name: "The market", x: 22, y: 0, width: 22, height: 11, open: false },
    { id: "orchard", name: "The orchard", x: 0, y: 32, width: 28, height: 12, open: false },
    { id: "shore", name: "The shore", x: 52, y: 0, width: 12, height: 44, open: false }
];
