import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "./types.ts";
import { SALMA_LOOK } from "./salma.ts";

/** Dina: nadia's daughter. */
export const DINA_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    growthStage: "child",
    hairAccessory: undefined,
    headscarfStyle: undefined,
    hairAccessoryColor: undefined,
    eyeColor: "hazel",
    skinTone: "tan",
    topColor: "purple"
};

/** Where Dina is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const DINA: PersonDef = {
    id: "dina",
    name: "Dina",
    look: DINA_LOOK,
    place: "camp",
    x: 30,
    y: 21,
    facing: "down",
    run: true,
    roam: { x: 28, y: 20, width: 5, height: 4 }
};
