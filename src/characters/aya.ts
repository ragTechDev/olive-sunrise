import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "./types.ts";
import { SALMA_LOOK } from "./salma.ts";

/** Aya: pupil. */
export const AYA_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "blonde",
    growthStage: "child",
    hairAccessory: undefined,
    headscarfStyle: undefined,
    hairAccessoryColor: undefined,
    eyeColor: "dark",
    skinTone: "medium",
    topColor: "yellow"
};

/** Where Aya is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const AYA: PersonDef = {
    id: "aya",
    name: "Aya",
    look: AYA_LOOK,
    place: "camp",
    indoors: true,
    x: 21,
    y: 6,
    facing: "down",
    run: true,
    roam: { x: 19, y: 5, width: 5, height: 4 }
};
