import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "./types.ts";
import { RAMI_LOOK } from "./rami.ts";

/** Hadi: amal's helper. */
export const HADI_LOOK: AvatarConfig = {
    ...RAMI_LOOK,
    hairColor: "red",
    growthStage: "teen",
    frontHairStyle: "centerPart",
    eyeColor: "brown",
    sleeveLength: "long",
    skinTone: "medium",
    topColor: "green",
    bottomColor: "grey"
};

/** Where Hadi is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const HADI: PersonDef = {
    id: "hadi",
    name: "Hadi",
    look: HADI_LOOK,
    place: "camp",
    indoors: true,
    x: 28,
    y: 7,
    facing: "right",
    run: true,
    roam: { x: 26, y: 6, width: 5, height: 4 }
};
