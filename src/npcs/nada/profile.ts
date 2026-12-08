import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef, Pose } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { SALMA_LOOK } from "../salma/profile.ts";

const READING: readonly Pose[] = [
    { armPose: "carry", armSide: "right" },
    { armPose: "carry", armSide: "right" },
    { armPose: "carry", armSide: "right", eyePose: "closed" },
    { armPose: "carry", armSide: "right" }
];

/** Nada: amal's helper. */
export const NADA_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "blonde",
    growthStage: "teen",
    eyeColor: "brown",
    skinTone: "light",
    topColor: "purple",
    hairAccessoryColor: "pink"
};

/** Where Nada is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const NADA: PersonDef = {
    id: "nada",
    name: "Nada",
    look: NADA_LOOK,
    place: "camp",
    x: 27,
    y: 8,
    facing: "down",
    idle: { frames: READING, ms: 1000 },
    schedule: SCHEDULE
};
