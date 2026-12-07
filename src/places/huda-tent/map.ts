import { defineMap, townTileset } from "@ragtechdev/pixel-sprites";
import { at, put } from "../helpers.ts";

/** Huda's tent: a table with a laptop under the shelf, boxes, and a mat folded away. */
export const blueInterior = defineMap(
    townTileset,
    ["NNNN", "NNNN", "NNNN"],
    [
        ...at("wall_shelf", [5, 1]),
        ...put("lantern", { fire: "dim" }, [4, 1]),
        // The table stands across the room, so two can sit behind it, facing the front, and write.
        ...at("market_table", [1, 3]),
        ...put("laptop", { state: "on" }, [4, 2]),
        ...at("tools", [5, 2]),
        ...at("stool", [1, 5]),
        ...at("box", [6, 3], [6, 4]),
        ...at("sack", [6, 2]),
        ...put("rug", { pattern: "stripe", size: "medium" }, [3, 4])
    ]
);
