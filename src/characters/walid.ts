import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "./types.ts";
import { FATHER_LOOK } from "./father.ts";

/** Walid: tends the grove. */
export const WALID_LOOK: AvatarConfig = {
    ...FATHER_LOOK,
    frontHairStyle: "bangs",
    eyeColor: "dark",
    skinTone: "brown",
    hairColor: "grey",
    topColor: "green",
    bottomColor: "grey"
};

/** Where Walid is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const WALID: PersonDef = {
    id: "walid",
    name: "Walid",
    look: WALID_LOOK,
    place: "camp",
    indoors: true,
    x: 21,
    y: 29,
    facing: "down",
    roam: { x: 19, y: 28, width: 5, height: 4 }
};
