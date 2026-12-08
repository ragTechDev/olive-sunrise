import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef, Pose } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { SALMA_LOOK } from "../salma/profile.ts";

const SIPPING: readonly Pose[] = [
    { armPose: "carry", armSide: "right" },
    { armPose: "carry", armSide: "right" },
    { armPose: "carry", armSide: "right" },
    { armPose: "drink", armSide: "right", eyePose: "closed" },
    { armPose: "drink", armSide: "right", eyePose: "closed" },
    { armPose: "carry", armSide: "right" }
];

/** Teta Wardeh: oldest on the lane, rests under the palms. */
export const WARDEH_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    eyeColor: "brown",
    hairLength: "chin",
    skinTone: "medium",
    hairColor: "white",
    topColor: "grey",
    hairAccessoryColor: "grey"
};

/** Where Teta Wardeh is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const WARDEH: PersonDef = {
    id: "wardeh",
    name: "Teta Wardeh",
    look: WARDEH_LOOK,
    place: "camp",
    x: 24,
    y: 29,
    facing: "down",
    idle: { frames: SIPPING, ms: 700, cup: true },
    schedule: SCHEDULE
};
