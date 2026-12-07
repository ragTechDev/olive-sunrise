import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "./types.ts";
import { RAMI_LOOK } from "./rami.ts";

/** Adam: grove child. */
export const ADAM_LOOK: AvatarConfig = {
    ...RAMI_LOOK,
    hairColor: "red",
    growthStage: "child",
    frontHairStyle: "centerPart",
    eyeColor: "brown",
    skinTone: "light",
    topColor: "red"
};

/** Where Adam is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const ADAM: PersonDef = {
    id: "adam",
    name: "Adam",
    look: ADAM_LOOK,
    place: "camp",
    indoors: true,
    x: 15,
    y: 26,
    facing: "down",
    run: true,
    roam: { x: 13, y: 25, width: 5, height: 4 }
};
