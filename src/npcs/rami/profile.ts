import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef, Pose } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";

const DELIGHTED: readonly Pose[] = [{}, {}, {}, {}, { emote: "sparkle_eyes" }, {}];

export const RAMI_LOOK: AvatarConfig = {
    skinTone: "medium",
    eyeColor: "brown",
    hairColor: "black",
    frontHairStyle: "bangs",
    hairLength: "ear",
    hairAccessory: "none",
    topStyle: "top",
    topLength: "regular",
    sleeveLength: "short",
    collar: "round",
    tuck: "untucked",
    topColor: "red",
    bottomStyle: "pants",
    bottomLength: "ankle",
    bottomColor: "grey",
    shoeStyle: "shoes",
    shoeColor: "grey"
};

/** Where Rami is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const RAMI: PersonDef = {
    id: "rami",
    name: "Rami",
    look: RAMI_LOOK,
    place: "camp",
    x: 2,
    y: 5,
    facing: "down",
    idle: { frames: DELIGHTED, ms: 1200 },
    schedule: SCHEDULE
};
