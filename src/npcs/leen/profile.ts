import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { SALMA_LOOK } from "../salma/profile.ts";

/** Leen: walks the beach path at dusk. */
export const LEEN_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "brown",
    growthStage: "teen",
    eyeColor: "brown",
    skinTone: "tan",
    topColor: "orange",
    hairAccessoryColor: "yellow"
};

/** Where Leen is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const LEEN: PersonDef = {
    id: "leen",
    name: "Leen",
    look: LEEN_LOOK,
    place: "camp",
    x: 30,
    y: 23,
    facing: "down",
    schedule: SCHEDULE
};
