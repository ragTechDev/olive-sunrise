import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { RAMI_LOOK } from "../rami/profile.ts";

/** Fadi: runs between the tent and the lorry road. */
export const FADI_LOOK: AvatarConfig = {
    ...RAMI_LOOK,
    hairColor: "blonde",
    growthStage: "teen",
    frontHairStyle: "sideSwept",
    eyeColor: "brown",
    sleeveLength: "long",
    skinTone: "tan",
    topColor: "blue",
    bottomColor: "grey"
};

/** Where Fadi is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const FADI: PersonDef = {
    id: "fadi",
    name: "Fadi",
    look: FADI_LOOK,
    place: "camp",
    x: 19,
    y: 19,
    facing: "down",
    schedule: SCHEDULE
};
