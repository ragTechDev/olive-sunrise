import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "./types.ts";
import { SALMA_LOOK } from "./salma.ts";

/** Leen: walks the beach path at dusk. */
export const LEEN_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "brown",
    growthStage: "teen",
    eyeColor: "brown",
    skinTone: "tan",
    topColor: "orange",
    hairAccessoryColor: "yellow"
};

/** Where Leen is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const LEEN: PersonDef = {
    id: "leen",
    name: "Leen",
    look: LEEN_LOOK,
    place: "camp",
    indoors: true,
    x: 30,
    y: 23,
    facing: "down",
    roam: { x: 28, y: 21, width: 5, height: 4 }
};
