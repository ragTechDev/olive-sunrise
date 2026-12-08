import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { FATHER_LOOK } from "../father/profile.ts";

export const YOUSEF_LOOK: AvatarConfig = { ...FATHER_LOOK, skinTone: "brown", hairColor: "grey", topColor: "white", bottomColor: "grey" };

/** Where Yousef is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const YOUSEF: PersonDef = {
    id: "yousef",
    name: "Yousef",
    look: YOUSEF_LOOK,
    place: "camp",
    x: 9,
    y: 10,
    facing: "down",
    schedule: SCHEDULE
};
