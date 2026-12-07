import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "./types.ts";
import { SALMA_LOOK } from "./salma.ts";

export const MARYAM_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "brown",
    skinTone: "deep",
    topColor: "yellow",
    hairAccessoryColor: "white"
};

/** Where Maryam is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const MARYAM: PersonDef = {
    id: "maryam",
    name: "Maryam",
    look: MARYAM_LOOK,
    place: "camp",
    x: 12,
    y: 6,
    facing: "right",
    roam: { x: 11, y: 6, width: 4, height: 2 }
};
