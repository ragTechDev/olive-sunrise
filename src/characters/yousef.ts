import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "./types.ts";
import { FATHER_LOOK } from "./father.ts";

export const YOUSEF_LOOK: AvatarConfig = { ...FATHER_LOOK, skinTone: "brown", hairColor: "grey", topColor: "white", bottomColor: "grey" };

/** Where Yousef is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const YOUSEF: PersonDef = {
    id: "yousef",
    name: "Yousef",
    look: YOUSEF_LOOK,
    place: "camp",
    x: 9,
    y: 10,
    facing: "down",
    lines: [
        "Sit, sit. Nobody is in a hurry in the morning. A map, is it? Maryam copied one, and it wobbles. Huda has the real one, they say.",
        "Your mother's tea is the best in the camp. Do not tell the others I said so."
    ]
};
