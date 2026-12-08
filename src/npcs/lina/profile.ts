import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef, Pose } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { SALMA_LOOK } from "../salma/profile.ts";

const STRETCH: readonly Pose[] = [
    { armPose: "work", eyePose: "closed", emote: "sleepy" },
    { armPose: "work", eyePose: "closed", emote: "sleepy" },
    { armPose: "raised", eyePose: "closed", mouthPose: "open", emote: "sleepy" },
    { armPose: "raised", eyePose: "closed", mouthPose: "open" },
    { armPose: "work" },
    { armPose: "work" },
    { armPose: "work" },
    { armPose: "work" }
];

/** Lina, Nour's teenage sister: a scarf and a dress to the floor. */
export const LINA_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    growthStage: "teen",
    skinTone: "tan",
    hairAccessoryColor: "pink",
    topColor: "yellow"
};

/** Where Lina is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const LINA: PersonDef = {
    id: "lina",
    name: "Lina",
    look: LINA_LOOK,
    rest: { x: -16, y: -6 },
    place: "tent",
    x: 2,
    y: 4,
    facing: "down",
    idle: { frames: STRETCH, ms: 700 },
    schedule: SCHEDULE
};
