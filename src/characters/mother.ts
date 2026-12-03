import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef, Pose } from "./types.ts";
import { SALMA_LOOK } from "./salma.ts";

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
    name: "Mother",
    look: { ...MOTHER_LOOK, bodyPose: "sitFloor", legs: "tucked" },
    place: "tent",
    x: 3,
    y: 2,
    facing: "down",
    idle: { frames: FOLDING, ms: 900 },
    lines: [
        "Ask the neighbours, Nour. Someone is keeping the committee's map.",
        "Take water. And do not carry more than you can. We are so proud of you."
    ]
};
