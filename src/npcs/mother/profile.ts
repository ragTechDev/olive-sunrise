import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef, Pose } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { SALMA_LOOK } from "../salma/profile.ts";

const FOLDING: readonly Pose[] = [{ armPose: "work" }, { armPose: "work" }, { armPose: "carry" }, { armPose: "work" }, { armPose: "work" }];

/** Nour's mother: a long dress to the floor, a loose grey headscarf, sandals. */
export const MOTHER_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    skinTone: "tan",
    hairAccessoryColor: "grey",
    topColor: "purple",
    shoeColor: "grey"
};

/** Where Mother is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const MOTHER: PersonDef = {
    id: "mother",
    name: "Hala",
    look: { ...MOTHER_LOOK, bodyPose: "sitFloor", legs: "crossed" },
    place: "tent",
    x: 3,
    y: 2,
    facing: "down",
    idle: { frames: FOLDING, ms: 900 },
    schedule: SCHEDULE
};
