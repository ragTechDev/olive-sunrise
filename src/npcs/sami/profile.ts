import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef, Pose } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { FATHER_LOOK } from "../father/profile.ts";

const MUSING: readonly Pose[] = [{}, {}, {}, { emote: "idea" }, {}, {}];

export const SAMI_LOOK: AvatarConfig = {
    ...FATHER_LOOK,
    hairColor: "brown",
    skinTone: "medium",
    topColor: "green",
    frontHairStyle: "centerPart"
};

/** Where Sami is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const SAMI: PersonDef = {
    id: "sami",
    name: "Sami",
    look: SAMI_LOOK,
    place: "camp",
    x: 27,
    y: 9,
    facing: "right",
    idle: { frames: MUSING, ms: 1300 },
    schedule: SCHEDULE
};
