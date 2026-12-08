import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { SALMA_LOOK } from "../salma/profile.ts";

/** Wafa: keeps the lane's herbs in tins. */
export const WAFA_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "blonde",
    eyeColor: "brown",
    skinTone: "light",
    topColor: "pink",
    hairAccessoryColor: "teal"
};

/** Where Wafa is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const WAFA: PersonDef = {
    id: "wafa",
    name: "Wafa",
    look: WAFA_LOOK,
    place: "camp",
    x: 12,
    y: 20,
    facing: "down",
    schedule: SCHEDULE
};
