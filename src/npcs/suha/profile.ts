import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef, Pose } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { SALMA_LOOK } from "../salma/profile.ts";

const CARRYING: readonly Pose[] = [
    { armPose: "carry", armSide: "right" },
    { armPose: "carry", armSide: "right" },
    { armPose: "work" },
    { armPose: "work" },
    { armPose: "carry", armSide: "right" }
];

/** Suha: volunteer at the humanitarian tent. */
export const SUHA_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "brown",
    eyeColor: "brown",
    skinTone: "light",
    topColor: "white",
    hairAccessoryColor: "teal"
};

/** Where Suha is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const SUHA: PersonDef = {
    id: "suha",
    name: "Suha",
    look: SUHA_LOOK,
    place: "camp",
    x: 28,
    y: 22,
    facing: "down",
    idle: { frames: CARRYING, ms: 900 },
    schedule: SCHEDULE
};
