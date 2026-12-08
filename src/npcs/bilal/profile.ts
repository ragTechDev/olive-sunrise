import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { RAMI_LOOK } from "../rami/profile.ts";

/** Bilal: lane child. */
export const BILAL_LOOK: AvatarConfig = {
    ...RAMI_LOOK,
    hairColor: "auburn",
    growthStage: "child",
    frontHairStyle: "centerPart",
    eyeColor: "dark",
    skinTone: "tan",
    topColor: "green"
};

/** Where Bilal is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const BILAL: PersonDef = {
    id: "bilal",
    name: "Bilal",
    look: BILAL_LOOK,
    place: "camp",
    x: 11,
    y: 30,
    facing: "down",
    run: true,
    schedule: SCHEDULE
};
