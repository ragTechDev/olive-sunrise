import { defineMap, townTileset } from "@ragtechdev/pixel-sprites";
import { at } from "../helpers.ts";
import { PILES } from "./spots.ts";

// The old house's yard, at sunrise, after the war: scorched earth (`N`) and bare path (`p`), with no grass and no trees. Terrain is one
// character per 2x2-tile block, and objects go on top in tile coordinates. Up the page is the neighbour's yard, behind a fence; the six
// piles of rubble are the thing to clear. Green comes back later in the game. The camp is another world (`campRows`): the way between
// them is the map.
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
