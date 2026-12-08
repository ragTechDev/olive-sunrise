import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { RAMI_LOOK } from "../rami/profile.ts";

/** Zaid: pupil. */
export const ZAID_LOOK: AvatarConfig = {
    ...RAMI_LOOK,
    hairColor: "brown",
    growthStage: "child",
    frontHairStyle: "bangs",
    eyeColor: "hazel",
    skinTone: "tan",
    topColor: "orange"
};

/** Where Zaid is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const ZAID: PersonDef = {
    id: "zaid",
    name: "Zaid",
    look: ZAID_LOOK,
    place: "camp",
    x: 23,
    y: 7,
    facing: "down",
    run: true,
    schedule: SCHEDULE
};
