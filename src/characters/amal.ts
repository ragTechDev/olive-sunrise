import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef, Pose } from "./types.ts";
import { SALMA_LOOK } from "./salma.ts";

const EXPLAINING: readonly Pose[] = [
    { armPose: "work" },
    { armPose: "work" },
    { armPose: "out" },
    { armPose: "work" },
    { armPose: "work" },
    { armPose: "work" }
];

/** Amal: teacher in the classroom tent. */
export const AMAL_LOOK: AvatarConfig = { ...SALMA_LOOK, eyeColor: "brown", skinTone: "tan", topColor: "teal", hairAccessoryColor: "white" };

/** Where Amal is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const AMAL: PersonDef = {
    id: "amal",
    name: "Amal",
    look: AMAL_LOOK,
    place: "camp",
    x: 25,
    y: 6,
    facing: "down",
    idle: { frames: EXPLAINING, ms: 800 }
};
