import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { SALMA_LOOK } from "../salma/profile.ts";

/** Dina: nadia's daughter. */
export const DINA_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "brown",
    growthStage: "child",
    hairAccessory: undefined,
    headscarfStyle: undefined,
    hairAccessoryColor: undefined,
    eyeColor: "hazel",
    skinTone: "tan",
    topColor: "purple"
};

/** Where Dina is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const DINA: PersonDef = {
    id: "dina",
    name: "Dina",
    look: DINA_LOOK,
    place: "camp",
    x: 24,
    y: 8,
    facing: "down",
    run: true,
    schedule: SCHEDULE
};
