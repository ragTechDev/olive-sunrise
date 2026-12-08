import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { RAMI_LOOK } from "../rami/profile.ts";

/** Hadi: amal's helper. */
export const HADI_LOOK: AvatarConfig = {
    ...RAMI_LOOK,
    hairColor: "red",
    growthStage: "teen",
    frontHairStyle: "centerPart",
    eyeColor: "brown",
    sleeveLength: "long",
    skinTone: "medium",
    topColor: "green",
    bottomColor: "grey"
};

/** Where Hadi is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const HADI: PersonDef = {
    id: "hadi",
    name: "Hadi",
    look: HADI_LOOK,
    place: "camp",
    x: 28,
    y: 7,
    facing: "right",
    run: true,
    schedule: SCHEDULE
};
