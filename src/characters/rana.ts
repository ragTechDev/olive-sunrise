import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef, Pose } from "./types.ts";
import { SALMA_LOOK } from "./salma.ts";

const SIPPING: readonly Pose[] = [
    { armPose: "carry", armSide: "right" },
    { armPose: "carry", armSide: "right" },
    { armPose: "carry", armSide: "right" },
    { armPose: "carry", armSide: "right" },
    { armPose: "drink", armSide: "right", eyePose: "closed" },
    { armPose: "drink", armSide: "right", eyePose: "closed" },
    { armPose: "carry", armSide: "right" },
    { armPose: "carry", armSide: "right" }
];

/** Rana, Nour's young sister: a child with her hair loose, in a dress to the floor. */
export const RANA_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    growthStage: "child",
    skinTone: "tan",
    hairAccessory: undefined,
    headscarfStyle: undefined,
    hairAccessoryColor: undefined,
    topColor: "red"
};

/** Where Rana is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const RANA: PersonDef = {
    id: "sister",
    name: "Rana",
    look: { ...RANA_LOOK, bodyPose: "sitFloor", legs: "crossed" },
    rest: { x: 16, y: 22 },
    place: "tent",
    x: 5,
    y: 3,
    facing: "down",
    idle: { frames: SIPPING, ms: 600, cup: true },
    lines: [
        "This tea is mostly hot water. Mother says it still counts.",
        "I am drawing the house from memory. The door is too small. It was bigger.",
        "Mother says I have to wait until you are back. I am waiting very hard."
    ]
};
