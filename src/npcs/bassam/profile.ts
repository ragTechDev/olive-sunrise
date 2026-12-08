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

/** Bassam: fisherman, mending a net on the beach. */
export const BASSAM_LOOK: AvatarConfig = {
    ...FATHER_LOOK,
    frontHairStyle: "sideSwept",
    eyeColor: "hazel",
    skinTone: "brown",
    hairColor: "grey",
    topColor: "blue",
    bottomColor: "grey"
};

/** Where Bassam is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const BASSAM: PersonDef = {
    id: "bassam",
    name: "Bassam",
    look: BASSAM_LOOK,
    place: "camp",
    x: 32,
    y: 12,
    facing: "right",
    idle: { frames: WORKING, ms: 800 },
    schedule: SCHEDULE
};
