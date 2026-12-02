import { defineMap, townTileset, type ObjectId, type PlacedObject } from "@ragtechdev/pixel-sprites";

const at = (id: ObjectId, ...spots: [number, number][]): PlacedObject[] => spots.map(([x, y]) => ({ id, x, y }));

/**
 * The block characters of a piece of rubble, and what the ground is once it is cleared. A block is 2x2 tiles, so one piece of rubble
 * is one block: `O` rubble on its own, `Q` rubble lying in scorched earth.
 */
export const RUBBLE: Readonly<Record<string, string>> = { O: "p", Q: "N" };

// The courtyard at sunrise. Terrain is one character per 2x2-tile block, and objects go on top in tile coordinates.
// Up the page is the neighbour's yard, behind a fence; the six `O` blocks are the rubble to clear.
export const courtyardRows = [
    "ttgggggggg",
    "gggggggggt",
    "gNpppppONg",
    "gpppppppOg",
    "gpppppppgg",
    "ggpppOppOg",
    "gNOpppppNg",
    "ggppppOgtt"
] as const;

export const courtyard = (rows: readonly string[] = courtyardRows) =>
    defineMap(
        townTileset,
        rows,
        [
            ...at("tree", [0, 0], [2, 0], [19, 0], [1, 14]),
            // The fence between the courtyard and the neighbour's yard. Salma is on the far side.
            ...at("fence", [10, 3], [11, 3], [12, 3], [13, 3], [14, 3], [15, 3], [16, 3], [17, 3], [18, 3], [19, 3]),
            // A cracked solar panel leaning on a box, a dead laptop on the ground and the kettle by the tent.
            { id: "solar_panel", x: 8, y: 6, damage: "half" },
            ...at("box", [9, 6]),
            ...at("laptop_off", [2, 7]),
            ...at("kettle", [9, 9]),
            ...at("flower", [2, 10], [12, 8], [15, 12])
        ],
        [],
        [{ config: { style: "ridge", size: 4 }, x: 3, y: 5 }]
    );

/** Where Salma stands, in tiles: in the next yard, behind the fence. */
export const SALMA = { x: 14, y: 2 } as const;
/** Where the hero starts, and the way they face. */
export const START = { x: 7, y: 9, facing: "up" } as const;
