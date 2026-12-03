import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef, Pose } from "./types.ts";

const EXPLAINING: readonly Pose[] = [
    { armPose: "work" },
    { armPose: "work" },
    { armPose: "out" },
    { armPose: "work" },
    { armPose: "work" },
    { armPose: "work" }
];

/** Nour's father: short black hair, a long-sleeved shirt over trousers and closed shoes. */
export const FATHER_LOOK: AvatarConfig = {
    skinTone: "tan",
    eyeColor: "dark",
    hairColor: "black",
    frontHairStyle: "sideSwept",
    hairLength: "ear",
    hairAccessory: "none",
    topStyle: "top",
    topLength: "hip",
    sleeveLength: "long",
    collar: "round",
    tuck: "untucked",
    topColor: "blue",
    bottomStyle: "pants",
    bottomLength: "ankle",
    bottomColor: "grey",
    shoeStyle: "shoes",
    shoeColor: "grey"
};

/** Where Father is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const FATHER: PersonDef = {
    id: "father",
    name: "Father",
    look: FATHER_LOOK,
    place: "tent",
    x: 3,
    y: 3,
    facing: "up",
    idle: { frames: EXPLAINING, ms: 800 },
    lines: [
        "The committee will mark the safe paths. Stay on them, my dear, and come home with good news!",
        "Come back before dark, and tell me what the wall looks like."
    ]
};
