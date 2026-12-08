import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { RAMI_LOOK } from "../rami/profile.ts";

/** Jad: fisherman's apprentice. */
export const JAD_LOOK: AvatarConfig = {
    ...RAMI_LOOK,
    hairColor: "brown",
    growthStage: "teen",
    frontHairStyle: "sideSwept",
    eyeColor: "dark",
    sleeveLength: "long",
    skinTone: "deep",
    topColor: "white",
    bottomColor: "grey"
};

/** Where Jad is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const JAD: PersonDef = {
    id: "jad",
    name: "Jad",
    look: JAD_LOOK,
    place: "camp",
    x: 31,
    y: 10,
    facing: "down",
    run: true,
    schedule: SCHEDULE
};
