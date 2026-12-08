import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { SALMA_LOOK } from "../salma/profile.ts";

/** Dunya: sews at the southern edge of the camp. */
export const DUNYA_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "auburn",
    eyeColor: "dark",
    skinTone: "medium",
    topColor: "orange",
    hairAccessoryColor: "white"
};

/** Where Dunya is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const DUNYA: PersonDef = {
    id: "dunya",
    name: "Dunya",
    look: DUNYA_LOOK,
    place: "camp",
    x: 6,
    y: 18,
    facing: "down",
    schedule: SCHEDULE
};
