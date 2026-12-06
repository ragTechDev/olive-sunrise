import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "./types.ts";
import { RAMI_LOOK } from "./rami.ts";

/** Zaid: pupil. */
export const ZAID_LOOK: AvatarConfig = {
    ...RAMI_LOOK,
    growthStage: "child",
    frontHairStyle: "bangs",
    eyeColor: "hazel",
    skinTone: "tan",
    topColor: "orange"
};

/** Where Zaid is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const ZAID: PersonDef = {
    id: "zaid",
    name: "Zaid",
    look: ZAID_LOOK,
    place: "camp",
    x: 23,
    y: 8,
    facing: "down",
    run: true,
    roam: { x: 21, y: 7, width: 5, height: 4 }
};
