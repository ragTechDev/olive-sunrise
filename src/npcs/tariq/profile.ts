import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef, Pose } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { FATHER_LOOK } from "../father/profile.ts";

const CARRYING: readonly Pose[] = [
    { armPose: "carry", armSide: "right" },
    { armPose: "carry", armSide: "right" },
    { armPose: "work" },
    { armPose: "work" },
    { armPose: "carry", armSide: "right" }
];

/** Tariq: volunteer at the humanitarian tent. */
export const TARIQ_LOOK: AvatarConfig = {
    ...FATHER_LOOK,
    hairColor: "auburn",
    frontHairStyle: "sideSwept",
    eyeColor: "brown",
    skinTone: "medium",
    topColor: "grey",
    bottomColor: "grey"
};

/** Where Tariq is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const TARIQ: PersonDef = {
    id: "tariq",
    name: "Tariq",
    look: TARIQ_LOOK,
    place: "camp",
    x: 29,
    y: 19,
    facing: "down",
    idle: { frames: CARRYING, ms: 900 },
    schedule: SCHEDULE
};
