import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "./types.ts";
import { SALMA_LOOK } from "./salma.ts";

/** Reem: beach child. */
export const REEM_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    growthStage: "child",
    hairAccessory: undefined,
    headscarfStyle: undefined,
    hairAccessoryColor: undefined,
    eyeColor: "brown",
    skinTone: "light",
    topColor: "red"
};

/** Where Reem is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const REEM: PersonDef = {
    id: "reem",
    name: "Reem",
    look: REEM_LOOK,
    place: "camp",
    x: 25,
    y: 12,
    facing: "down",
    run: true,
    roam: { x: 23, y: 11, width: 5, height: 4 }
};
