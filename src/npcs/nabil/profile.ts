import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { FATHER_LOOK } from "../father/profile.ts";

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
    x: 13,
    y: 28,
    facing: "down",
    schedule: SCHEDULE
};
