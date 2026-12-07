import { defineMap, houseTileset } from "@ragtechdev/pixel-sprites";
import { at } from "../helpers.ts";
import { HOME_PILES } from "./spots.ts";

// The inside of Nour's old house, after the blast: the far wall along the top, a thin wall at each side, the near wall with a doorway in it,
// and a floor with broken patches. The roof is gone, so the light comes straight in. A table and chairs that were never moved, what is left of
// the kitchen against the far wall, and the fallen ceiling lying in heaps on the floor. Terrain is one character per 2x2-tile block.
export const homeRows = ["hhhhhhhh", "lfbffbfr", "lffbffbr", "lbffffbr", "lfffbffr", "lffbfffr", "LFFSGEFR"] as const;

export const ruinedHome = (rows: readonly string[] = homeRows) =>
    defineMap(houseTileset, rows, [
        // The kitchen wall: a stove and a sink, burnt and cracked.
        { id: "stove", x: 12, y: 2, damage: "ruin" },
        { id: "sink", x: 13, y: 2, damage: "half" },
        { id: "wall_shelf", x: 4, y: 2, damage: "ruin" },
        // The family table, still standing, and its chairs.
        { id: "table", x: 8, y: 7, damage: "half" },
        { id: "chair", x: 7, y: 7, damage: "ruin" },
        { id: "chair", x: 9, y: 8, damage: "ruin" },
        ...at("kettle", [14, 10]),
        // The fallen ceiling.
        ...HOME_PILES.map(([x, y]) => ({ id: "rock_pile" as const, x, y }))
    ]);
