import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "./types.ts";
import { FATHER_LOOK } from "./father.ts";

/** Nabil: walks the lane with a handcart. */
export const NABIL_LOOK: AvatarConfig = {
    ...FATHER_LOOK,
    hairColor: "red",
    frontHairStyle: "sideSwept",
    eyeColor: "brown",
    skinTone: "brown",
    topColor: "blue",
    bottomColor: "grey"
};

/** Where Nabil is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const NABIL: PersonDef = {
    id: "nabil",
    name: "Nabil",
    look: NABIL_LOOK,
    place: "camp",
    indoors: true,
    x: 13,
    y: 28,
    facing: "down",
    roam: { x: 11, y: 27, width: 5, height: 4 }
};
