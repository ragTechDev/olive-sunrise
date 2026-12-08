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

/** Nadia: fills the water jugs. */
export const NADIA_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "auburn",
    eyeColor: "dark",
    skinTone: "brown",
    topColor: "green",
    hairAccessoryColor: "yellow"
};

/** Where Nadia is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const NADIA: PersonDef = {
    id: "nadia",
    name: "Nadia",
    look: NADIA_LOOK,
    place: "camp",
    x: 22,
    y: 24,
    facing: "down",
    idle: { frames: CARRYING, ms: 900 },
    schedule: SCHEDULE
};
