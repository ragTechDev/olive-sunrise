import { defineMap, townTileset } from "@ragtechdev/pixel-sprites";
import { at, put } from "../helpers.ts";
import { TENTS } from "./tents.ts";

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
            // the game plays the fire over it (`fireCycle`), and "dim" is the smallest frame
            ...put("brick_stove", { fire: "dim" }, [7, 9]),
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
