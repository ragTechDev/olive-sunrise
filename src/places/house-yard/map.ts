import { defineMap, townTileset } from "@ragtechdev/pixel-sprites";
import { at } from "../helpers.ts";
import { HOUSES, PILES } from "./spots.ts";

// Fig Lane, at sunrise, after the war: scorched earth (`N`) and bare path (`p`), with no grass and no trees. Terrain is one character per 2x2-tile
// block, and objects go on top in tile coordinates. Four ruined houses stand along the top, each with rubble piled about it, and the lane
// runs below them. Green comes back later in the game. The camp is another world (`campRows`): the way between them is the map.
export const courtyardRows = [
    "NNNNNNNNNNNN",
    "NNNNNNNNNNNN",
    "NNNNNNNNNNNN",
    "NppppppppppN",
    "NppppppppppN",
    "NppppppppppN",
    "NNppppppppNN",
    "NNNppppppNNN"
] as const;

export const courtyard = (rows: readonly string[] = courtyardRows) =>
    defineMap(
        townTileset,
        rows,
        [
            // What is left of Nour's house's yard: a cracked solar panel leaning on a box, a kettle, and the stump of the olive tree at the corner.
            ...at("box", [11, 6]),
            { id: "solar_panel", x: 12, y: 6, damage: "half" },
            ...at("kettle", [14, 10]),
            ...at("olive_stump", [11, 8]),
            // The rubble about every house.
            ...PILES.map(([x, y]) => ({ id: "rock_pile" as const, x, y }))
        ],
        // The ruined houses, each with its own door colour.
        HOUSES.map((h) => ({ config: { damage: "ruin", width: 5, storeys: 1, doorColor: h.doorColor }, x: h.x, y: h.y }))
    );
