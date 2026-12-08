import { defineMap, townTileset } from "@ragtechdev/pixel-sprites";
import { at, put } from "../helpers.ts";
import { AID } from "./aid.ts";
import { TENTS } from "./tents.ts";

/**
 * Tent City, as terrain blocks of 2x2 tiles (40x32 tiles): bare earth (`N`) with a wide beaten path (`p`) through the middle, a beach road east to the
 * sea and a road south, a pale sand beach (`a`) along the coast, rubble in the earth round the two ruins (`Q`), and the sea down the east side in
 * a gentle curve (`w`: water, which blocks; the shoreline is drawn along it).
 * The first twenty by sixteen tiles are where the day begins and have not moved; the city grows east and south from there.
 */
export const campRows = [
    "NNNNNNNNNNNNNNNNNaww",
    "NNNNNNNNNNNNNNNNawww",
    "NNNNNNNNNNNNNNNNawww",
    "NppppppppNNNNNNNawww",
    "Npppppppppppppppaaww",
    "Npppppppppppppppaaww",
    "NNppppppNppNNNNNawww",
    "NNNNNNNNNppNNQaaawww",
    "NNNNNNNNNppNQQQaawww",
    "NNNNNNNNNppNNNaaawww",
    "NNNNNNNNNppNNNaawwww",
    "NNNNNNNNNppNNaaawwww",
    "QQQNNNNNNpppppawwwww",
    "QQQQNNNNNppppawwwwww",
    "NQQNNNNNNNNNaawwwwww",
    "NNNNNNNNNNNNaawwwwww"
] as const;

/** The same ground with the sea turned to land and the sand to path (the sheet's beach is path-coloured): the committee's map lays its own sea and beach along the coast, so it shows the city's land only. */
export const campLandRows: readonly string[] = campRows.map((r) => r.replaceAll("w", "N").replaceAll("a", "p"));

/** Tent City: its tents (with the doors Nour can go into), the classroom and the humanitarian tent, ruins and rubble, a few trees, and the people's things. */
/**
 * The camp's rows as the map holds them: the sea turned to sand, so no tile of it blocks. The sea is not a wall of tiles: its edge is a curve that comes
 * in and goes out, so what keeps people out of it follows that edge (`waterEdge` in `src/render/camp-ground.ts`), and they can walk right up to it.
 */
export const campWalkRows: readonly string[] = campRows.map((r) => r.replaceAll("w", "a"));

export const camp = (rows: readonly string[] = campWalkRows) =>
    defineMap(
        townTileset,
        rows,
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
            // The water line on the east side of the camp, which Sami minds: a pail, a jug and a can in a row.
            ...at("pail", [28, 8]),
            ...at("water_jug", [28, 9]),
            ...at("jerrycan", [28, 10]),
            ...at("gas_cylinder", [6, 12]),
            ...at("sack", [2, 7]),
            ...put("lantern", { fire: "dim" }, [11, 8]),
            ...at("rain_barrel", [7, 14]),
            // What grows in a camp: a date palm at the edge, a cactus and an oleander in a tin, a succulent by a tent.
            ...put("palm", { species: "date_palm" }, [18, 2]),
            ...put("cactus", { species: "prickly_pear" }, [0, 14]),
            ...put("shrub", { species: "oleander" }, [12, 14]),
            ...put("succulent", { species: "spanish_dagger" }, [6, 14]),
            // The classroom: a board on its side, benches and a low table, and a book left on the ground.
            ...at("chalkboard", [26, 3]),
            ...at("stool", [22, 5], [24, 5]),
            ...put("camp_table", { style: "folding" }, [26, 5]),
            ...at("book", [28, 5]),
            // The humanitarian tent's supplies: crates and sacks, water in barrels and cans, and a solar panel for its lamp.
            ...at("crate", [27, 19], [27, 20], [21, 19]),
            ...at("sack", [21, 20], [27, 21]),
            ...at("rain_barrel", [21, 22], [23, 23]),
            ...at("jerrycan", [25, 23], [26, 23]),
            ...put("lantern", { fire: "dim" }, [21, 21]),
            // The shelter's distribution table, where the give-out is set up in the afternoon, with a sack and a crate beside it.
            ...put("camp_table", { style: "folding" }, [AID.table.x, AID.table.y]),
            ...at("sack", [AID.table.x - 1, AID.table.y]),
            ...at("crate", [AID.table.x - 1, AID.table.y + 1]),
            // Mazen's solar station south of the orange tent: a hub of panels and batteries, with a shelf of things left to charge.
            ...at("solar_panel_hub", [11, 18]),
            ...at("battery", [10, 20], [12, 20]),
            ...at("workbench", [9, 19]),
            // Rubble and stones where houses fell, and sticks and stones along the beach.
            ...at("rock_heap", [7, 24], [11, 21], [25, 28]),
            ...at("rock_heap", [18, 20], [9, 30]),
            ...at("rock", [7, 26], [12, 22], [19, 25], [33, 5], [34, 12], [31, 19]),
            ...at("stick", [33, 7], [32, 17], [29, 24]),
            // A small cluster of trees south of the humanitarian tent, inland of the beach: olives and date palms, and an oleander in the shade.
            ...put("palm", { species: "date_palm" }, [23, 25], [26, 26]),
            ...put("fruit_olive", {}, [20, 24], [20, 27]),
            ...put("shrub", { species: "oleander" }, [23, 30], [28, 24])
        ],
        // Two houses that did not stand: roofs fallen in, walls cracked.
        [
            { config: { damage: "ruin", width: 6, storeys: 1 }, x: 1, y: 24 },
            { config: { damage: "ruin", width: 5, storeys: 1 }, x: 27, y: 13 }
        ],
        TENTS
    );
