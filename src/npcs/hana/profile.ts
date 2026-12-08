import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { SALMA_LOOK } from "../salma/profile.ts";

export const HANA_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "auburn",
    growthStage: "teen",
    skinTone: "medium",
    topColor: "teal",
    hairAccessoryColor: "yellow"
};

/** Where Hana is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const HANA: PersonDef = {
    id: "hana",
    name: "Hana",
    look: HANA_LOOK,
    place: "camp",
    x: 13,
    y: 6,
    facing: "down",
    run: true,
    schedule: SCHEDULE
};
