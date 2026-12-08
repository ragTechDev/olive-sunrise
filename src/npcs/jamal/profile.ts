import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef, Pose } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { FATHER_LOOK } from "../father/profile.ts";

const WORKING: readonly Pose[] = [
    { armPose: "work" },
    { armPose: "work" },
    { armPose: "work" },
    { armPose: "out" },
    { armPose: "work" },
    { armPose: "work" }
];

/** Jamal: fishes with a hand line from the beach south of the first ruin. */
export const JAMAL_LOOK: AvatarConfig = {
    ...FATHER_LOOK,
    frontHairStyle: "centerPart",
    eyeColor: "dark",
    skinTone: "medium",
    hairColor: "black",
    topColor: "orange",
    bottomColor: "grey"
};

/** Where Jamal is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const JAMAL: PersonDef = {
    id: "jamal",
    name: "Jamal",
    look: JAMAL_LOOK,
    place: "camp",
    x: 33,
    y: 19,
    facing: "right",
    idle: { frames: WORKING, ms: 900 },
    schedule: SCHEDULE
};
