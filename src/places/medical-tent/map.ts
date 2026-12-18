import { defineMap, townTileset } from "@ragtechdev/pixel-sprites";
import { at, put } from "../helpers.ts";

/** The medical tent: two cots, a folding table with the doctor's things, a shelf of supplies, a water jug and a lantern. */
export const medicalInterior = defineMap(
    townTileset,
    ["NNNN", "NNNN", "NNNN"],
    [
        ...at("wall_shelf", [2, 1]),
        ...put("lantern", { fire: "dim" }, [7, 1]),
        ...at("water_jug", [6, 1]),
        ...at("box", [5, 1]),
        // The cot by the wall that is Nour's when she is carried in, and the one beside the door that is always made up for someone else.
        ...put("mattress", { size: "single" }, [7, 3]),
        ...put("mattress", { size: "single" }, [1, 3]),
        ...put("camp_table", { style: "folding" }, [4, 2]),
        ...at("pail", [1, 1]),
        ...put("rug", { pattern: "border", size: "medium" }, [3, 4])
    ]
);
