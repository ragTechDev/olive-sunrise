import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { SALMA_LOOK } from "../salma/profile.ts";

export const YARA_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "blonde",
    growthStage: "child",
    skinTone: "light",
    topColor: "purple",
    hairAccessory: undefined,
    headscarfStyle: undefined,
    hairAccessoryColor: undefined
};

/** Where Yara is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const YARA: PersonDef = {
    id: "yara",
    name: "Yara",
    look: YARA_LOOK,
    place: "camp",
    x: 3,
    y: 10,
    facing: "up",
    run: true,
    schedule: SCHEDULE
};
