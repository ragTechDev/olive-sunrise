import { defineMap, townTileset } from "@ragtechdev/pixel-sprites";
import { at, put } from "../helpers.ts";

/** The classroom tent: a board on the back wall, a low table with a book, a stool or two and a rug for the children to sit on. */
export const schoolInterior = defineMap(
    townTileset,
    ["NNNN", "NNNN", "NNNN"],
    [
        ...at("chalkboard", [3, 1]),
        ...put("lantern", { fire: "dim" }, [7, 1]),
        ...at("stool", [1, 3], [1, 4]),
        ...put("camp_table", { style: "folding" }, [6, 2]),
        ...at("book", [6, 3]),
        ...put("rug", { pattern: "stripe", size: "medium" }, [3, 4])
    ]
);
