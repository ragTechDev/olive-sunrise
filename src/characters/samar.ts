import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "./types.ts";
import { SALMA_LOOK } from "./salma.ts";

/** Samar: keeps a small notebook of the lane's names. */
export const SAMAR_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "auburn",
    growthStage: "teen",
    eyeColor: "brown",
    skinTone: "deep",
    topColor: "yellow",
    hairAccessoryColor: "white"
};

/** Where Samar is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const SAMAR: PersonDef = {
    id: "samar",
    name: "Samar",
    look: SAMAR_LOOK,
    place: "camp",
    indoors: true,
    x: 11,
    y: 16,
    facing: "down",
    roam: { x: 9, y: 15, width: 5, height: 4 }
};
