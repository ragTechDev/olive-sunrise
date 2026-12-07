import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "./types.ts";
import { FATHER_LOOK } from "./father.ts";

/** Salim: carries messages along the beach road. */
export const SALIM_LOOK: AvatarConfig = {
    ...FATHER_LOOK,
    hairColor: "blonde",
    frontHairStyle: "centerPart",
    eyeColor: "hazel",
    skinTone: "tan",
    topColor: "orange",
    bottomColor: "grey"
};

/** Where Salim is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const SALIM: PersonDef = {
    id: "salim",
    name: "Salim",
    look: SALIM_LOOK,
    place: "camp",
    indoors: true,
    x: 22,
    y: 11,
    facing: "down",
    roam: { x: 20, y: 10, width: 5, height: 4 }
};
