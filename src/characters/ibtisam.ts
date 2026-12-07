import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "./types.ts";
import { SALMA_LOOK } from "./salma.ts";

/** Ibtisam: neighbour at the orange tent. */
export const IBTISAM_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "brown",
    eyeColor: "dark",
    skinTone: "tan",
    topColor: "red",
    hairAccessoryColor: "white"
};

/** Where Ibtisam is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const IBTISAM: PersonDef = {
    id: "ibtisam",
    name: "Ibtisam",
    look: IBTISAM_LOOK,
    place: "camp",
    indoors: true,
    x: 3,
    y: 22,
    facing: "down",
    roam: { x: 1, y: 21, width: 5, height: 4 }
};
