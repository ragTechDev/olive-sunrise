import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { SALMA_LOOK } from "../salma/profile.ts";

export const MARYAM_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "brown",
    skinTone: "deep",
    topColor: "yellow",
    hairAccessoryColor: "white"
};

/** Where Maryam is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const MARYAM: PersonDef = {
    id: "maryam",
    name: "Maryam",
    look: MARYAM_LOOK,
    place: "camp",
    x: 12,
    y: 6,
    facing: "right",
    schedule: SCHEDULE
};
