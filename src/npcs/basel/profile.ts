import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { RAMI_LOOK } from "../rami/profile.ts";

/** Basel: beach child. */
export const BASEL_LOOK: AvatarConfig = {
    ...RAMI_LOOK,
    hairColor: "brown",
    growthStage: "child",
    frontHairStyle: "centerPart",
    eyeColor: "brown",
    skinTone: "tan",
    topColor: "teal"
};

/** Where Basel is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const BASEL: PersonDef = {
    id: "basel",
    name: "Basel",
    look: BASEL_LOOK,
    place: "camp",
    x: 28,
    y: 11,
    facing: "down",
    run: true,
    schedule: SCHEDULE
};
