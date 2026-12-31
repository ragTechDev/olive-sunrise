import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef, Pose } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { SALMA_LOOK } from "../salma/profile.ts";
import { followsPlayer, NATURAL_HAIR, type FamilyColours, type FamilyHair } from "../family.ts";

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

/** Lina, Nour's teenage sister: a scarf and a dress to the floor. Beside a player without a headscarf she wears none (`../family.ts`). */
export const LINA_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    growthStage: "teen",
    skinTone: "tan",
    hairAccessoryColor: "pink",
    topColor: "yellow"
};

/** Her hair when she goes without the scarf: loose past the shoulders, swept to one side, straight, behind her shoulders. */
export const LINA_HAIR: FamilyHair = {
    frontHairStyle: "sideSwept",
    hairLength: "armpit",
    backHairStyle: "looseU",
    hairDrape: "behindShoulder",
    hairTexture: "straight",
    hairAccessory: "none"
};

/** The player's colours she takes: the natural ones but grey and white, as a teenager's hair is neither. Beside any other she keeps her own black. */
export const LINA_COLOURS: FamilyColours = { takes: NATURAL_HAIR.filter((c) => c !== "grey" && c !== "white") };

const linaLook = followsPlayer(LINA_LOOK, LINA_HAIR, LINA_COLOURS);

/** Where Lina is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const LINA: PersonDef = {
    id: "lina",
    name: "Lina",
    // Read each time: it follows the player's choice of a headscarf.
    get look() {
        return linaLook();
    },
    rest: { x: -16, y: -6 },
    place: "tent",
    x: 2,
    y: 4,
    facing: "down",
    idle: { frames: STRETCH, ms: 700 },
    schedule: SCHEDULE
};
