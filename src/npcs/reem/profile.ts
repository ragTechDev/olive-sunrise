import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { SALMA_LOOK } from "../salma/profile.ts";

/** Reem: beach child. */
export const REEM_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "blonde",
    growthStage: "child",
    hairAccessory: undefined,
    headscarfStyle: undefined,
    hairAccessoryColor: undefined,
    eyeColor: "brown",
    skinTone: "light",
    topColor: "red"
};

/** Where Reem is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const REEM: PersonDef = {
    id: "reem",
    name: "Reem",
    look: REEM_LOOK,
    place: "camp",
    x: 25,
    y: 7,
    facing: "down",
    run: true,
    schedule: SCHEDULE
};
