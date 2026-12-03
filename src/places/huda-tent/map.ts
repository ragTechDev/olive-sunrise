import { defineMap, townTileset } from "@ragtechdev/pixel-sprites";
import { at, put } from "../helpers.ts";

/** Huda's tent: a table with a laptop under the shelf, boxes, and a mat folded away. */
export const blueInterior = defineMap(
    townTileset,
    ["NNNN", "NNNN", "NNNN"],
    [
        ...at("wall_shelf", [5, 1]),
        ...put("lantern", { fire: "dim" }, [4, 1]),
        ...at("market_table", [1, 2]),
        ...put("laptop", { state: "on" }, [3, 2]),
        ...at("tools", [4, 2]),
        ...at("stool", [1, 3]),
        ...at("box", [6, 3], [6, 4]),
        ...at("sack", [5, 3]),
        ...put("rug", { pattern: "stripe", size: "medium" }, [3, 4])
    ]
);
