import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { SALMA_LOOK } from "../salma/profile.ts";

/** Jana: lane child. */
export const JANA_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "red",
    growthStage: "child",
    hairAccessory: undefined,
    headscarfStyle: undefined,
    hairAccessoryColor: undefined,
    eyeColor: "hazel",
    skinTone: "medium",
    topColor: "pink"
};

/** Where Jana is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const JANA: PersonDef = {
    id: "jana",
    name: "Jana",
    look: JANA_LOOK,
    place: "camp",
    x: 9,
    y: 24,
    facing: "down",
    run: true,
    schedule: SCHEDULE
};
