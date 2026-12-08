import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { SALMA_LOOK } from "../salma/profile.ts";

/** Ruba: walid's helper. */
export const RUBA_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "brown",
    growthStage: "teen",
    eyeColor: "hazel",
    skinTone: "medium",
    topColor: "teal",
    hairAccessoryColor: "white"
};

/** Where Ruba is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const RUBA: PersonDef = {
    id: "ruba",
    name: "Ruba",
    look: RUBA_LOOK,
    place: "camp",
    x: 18,
    y: 26,
    facing: "down",
    run: true,
    schedule: SCHEDULE
};
