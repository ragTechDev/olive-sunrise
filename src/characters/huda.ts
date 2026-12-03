import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "./types.ts";
import { SALMA_LOOK } from "./salma.ts";

/** Huda, the neighbour with the map, in a blue dress and a white scarf. */
export const HUDA_LOOK: AvatarConfig = { ...SALMA_LOOK, skinTone: "light", topColor: "blue", hairAccessoryColor: "white" };

/** Where Huda is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const HUDA: PersonDef = {
    id: "huda",
    name: "Huda",
    look: HUDA_LOOK,
    place: "blue",
    x: 3,
    y: 3,
    facing: "down",
    lines: ["Go on, the house is waiting."]
};
