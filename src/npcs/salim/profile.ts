import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { FATHER_LOOK } from "../father/profile.ts";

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
    x: 22,
    y: 11,
    facing: "down",
    schedule: SCHEDULE
};
