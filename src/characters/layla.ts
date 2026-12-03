import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "./types.ts";
import { SALMA_LOOK } from "./salma.ts";

export const LAYLA_LOOK: AvatarConfig = { ...SALMA_LOOK, skinTone: "light", topColor: "pink", hairAccessoryColor: "purple" };

/** Where Layla is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const LAYLA: PersonDef = {
    id: "layla",
    name: "Layla",
    look: LAYLA_LOOK,
    place: "camp",
    x: 1,
    y: 9,
    facing: "down",
    roam: { x: 0, y: 8, width: 4, height: 3 },
    lines: [
        "The safe paths? Huda has the real one. Colours, Nour: blue, yellow, red. Find the blue tent and you are there.",
        "I hung my washing on the yellow tent's rope. It does not mind."
    ]
};
