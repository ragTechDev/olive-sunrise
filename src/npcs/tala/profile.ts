import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { SALMA_LOOK } from "../salma/profile.ts";

export const TALA_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "red",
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
    schedule: SCHEDULE
};
