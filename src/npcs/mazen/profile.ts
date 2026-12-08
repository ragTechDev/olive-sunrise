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

/** Mazen: fixes radios and torches. */
export const MAZEN_LOOK: AvatarConfig = {
    ...FATHER_LOOK,
    hairColor: "brown",
    frontHairStyle: "centerPart",
    eyeColor: "hazel",
    skinTone: "medium",
    topColor: "white",
    bottomColor: "grey"
};

/** Where Mazen is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const MAZEN: PersonDef = {
    id: "mazen",
    name: "Mazen",
    look: MAZEN_LOOK,
    place: "camp",
    x: 9,
    y: 18,
    facing: "down",
    idle: { frames: WORKING, ms: 800 },
    schedule: SCHEDULE
};
