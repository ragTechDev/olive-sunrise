import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "./types.ts";
import { SALMA_LOOK } from "./salma.ts";

export const TALA_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    growthStage: "child",
    skinTone: "deep",
    topColor: "orange",
    hairAccessory: undefined,
    headscarfStyle: undefined,
    hairAccessoryColor: undefined
};

/** Where Tala is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const TALA: PersonDef = {
    id: "tala",
    name: "Tala",
    look: TALA_LOOK,
    place: "camp",
    x: 13,
    y: 7,
    facing: "left",
    run: true,
    roam: { x: 1, y: 6, width: 16, height: 3 },
    lines: ["Omar says he is the fastest. He is the second fastest.", "Going to the house? Can you look for my skipping rope? It was blue."]
};
