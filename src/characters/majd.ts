import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "./types.ts";
import { RAMI_LOOK } from "./rami.ts";

/** Majd: runs errands for the south lane. */
export const MAJD_LOOK: AvatarConfig = {
    ...RAMI_LOOK,
    hairColor: "auburn",
    growthStage: "teen",
    frontHairStyle: "sideSwept",
    eyeColor: "brown",
    sleeveLength: "long",
    skinTone: "tan",
    topColor: "purple",
    bottomColor: "grey"
};

/** Where Majd is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const MAJD: PersonDef = {
    id: "majd",
    name: "Majd",
    look: MAJD_LOOK,
    place: "camp",
    indoors: true,
    x: 7,
    y: 30,
    facing: "down",
    run: true,
    roam: { x: 5, y: 28, width: 5, height: 4 }
};
