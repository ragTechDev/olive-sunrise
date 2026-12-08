import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { RAMI_LOOK } from "../rami/profile.ts";

export const KARIM_LOOK: AvatarConfig = {
    ...RAMI_LOOK,
    hairColor: "blonde",
    growthStage: "teen",
    skinTone: "tan",
    topColor: "blue",
    bottomColor: "grey",
    sleeveLength: "long"
};

/** Where Karim is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const KARIM: PersonDef = {
    id: "karim",
    name: "Karim",
    look: KARIM_LOOK,
    place: "camp",
    x: 12,
    y: 13,
    facing: "left",
    run: true,
    schedule: SCHEDULE
};
