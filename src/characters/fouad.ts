import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef, Pose } from "./types.ts";
import { FATHER_LOOK } from "./father.ts";

const WORKING: readonly Pose[] = [
    { armPose: "work" },
    { armPose: "work" },
    { armPose: "work" },
    { armPose: "out" },
    { armPose: "work" },
    { armPose: "work" }
];

/** Fouad: builds benches and shelves from crate wood. */
export const FOUAD_LOOK: AvatarConfig = {
    ...FATHER_LOOK,
    frontHairStyle: "sideSwept",
    eyeColor: "hazel",
    skinTone: "light",
    hairColor: "brown",
    topColor: "teal",
    bottomColor: "grey"
};

/** Where Fouad is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const FOUAD: PersonDef = {
    id: "fouad",
    name: "Fouad",
    look: FOUAD_LOOK,
    place: "camp",
    indoors: true,
    x: 4,
    y: 15,
    facing: "down",
    idle: { frames: WORKING, ms: 800 }
};
