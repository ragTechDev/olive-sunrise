import { defineMap, townTileset } from "@ragtechdev/pixel-sprites";
import { at, put } from "../helpers.ts";

/** The family tent: a shelf, a box or two, a lantern, a kettle and a sleeping mat. */
export const tentInterior = defineMap(
    townTileset,
    ["NNNN", "NNNN", "NNNN"],
    [
        ...at("wall_shelf", [2, 1]),
        ...put("lantern", { fire: "dim" }, [7, 1]),
        ...at("gas_cylinder", [5, 1]),
        ...at("box", [6, 1]),
        ...at("kettle", [1, 2]),
        ...put("mattress", { size: "double" }, [1, 3]),
        // Nour's own, by the lantern: she lies on it to sleep.
        ...put("mattress", { size: "single" }, [7, 2]),
        ...at("teapot", [5, 2]),
        ...at("pail", [1, 1]),
        ...at("water_jug", [2, 2]),
        ...put("rug", { pattern: "border", size: "medium" }, [5, 3])
    ]
);
