import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef, Pose } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { SALMA_LOOK } from "../salma/profile.ts";

const EXPLAINING: readonly Pose[] = [
    { armPose: "work" },
    { armPose: "work" },
    { armPose: "out" },
    { armPose: "work" },
    { armPose: "work" },
    { armPose: "work" }
];

/** Amal: teacher in the classroom tent, where she stands among the benches. */
export const AMAL_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "brown",
    eyeColor: "brown",
    skinTone: "tan",
    topColor: "teal",
    hairAccessoryColor: "white"
};

/** Where Amal is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const AMAL: PersonDef = {
    id: "amal",
    name: "Amal",
    look: AMAL_LOOK,
    place: "school",
    x: 5,
    y: 3,
    facing: "left",
    idle: { frames: EXPLAINING, ms: 800 },
    schedule: SCHEDULE
};
