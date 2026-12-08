import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { FATHER_LOOK } from "../father/profile.ts";

/** Walid: tends the grove. */
export const WALID_LOOK: AvatarConfig = {
    ...FATHER_LOOK,
    frontHairStyle: "bangs",
    eyeColor: "dark",
    skinTone: "brown",
    hairColor: "grey",
    topColor: "green",
    bottomColor: "grey"
};

/** Where Walid is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const WALID: PersonDef = {
    id: "walid",
    name: "Walid",
    look: WALID_LOOK,
    place: "camp",
    x: 21,
    y: 29,
    facing: "down",
    schedule: SCHEDULE
};
