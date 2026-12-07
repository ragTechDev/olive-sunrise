import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "./types.ts";
import { SALMA_LOOK } from "./salma.ts";

/** Jana: lane child. */
export const JANA_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "red",
    growthStage: "child",
    hairAccessory: undefined,
    headscarfStyle: undefined,
    hairAccessoryColor: undefined,
    eyeColor: "hazel",
    skinTone: "medium",
    topColor: "pink"
};

/** Where Jana is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const JANA: PersonDef = {
    id: "jana",
    name: "Jana",
    look: JANA_LOOK,
    place: "camp",
    indoors: true,
    x: 9,
    y: 24,
    facing: "down",
    run: true,
    roam: { x: 7, y: 23, width: 5, height: 4 }
};
