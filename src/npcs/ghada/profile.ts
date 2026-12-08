import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { SALMA_LOOK } from "../salma/profile.ts";

/** Ghada: neighbour at the pink tent. */
export const GHADA_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "brown",
    eyeColor: "dark",
    skinTone: "medium",
    topColor: "pink",
    hairAccessoryColor: "white"
};

/** Where Ghada is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const GHADA: PersonDef = {
    id: "ghada",
    name: "Ghada",
    look: GHADA_LOOK,
    place: "camp",
    x: 33,
    y: 9,
    facing: "right",
    schedule: SCHEDULE
};
