import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef, Pose } from "./types.ts";
import { FATHER_LOOK } from "./father.ts";

const MUSING: readonly Pose[] = [{}, {}, {}, { emote: "idea" }, {}, {}];

export const SAMI_LOOK: AvatarConfig = { ...FATHER_LOOK, skinTone: "medium", topColor: "green", frontHairStyle: "centerPart" };

/** Where Sami is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const SAMI: PersonDef = {
    id: "sami",
    name: "Sami",
    look: SAMI_LOOK,
    place: "camp",
    x: 14,
    y: 14,
    facing: "up",
    idle: { frames: MUSING, ms: 1300 },
    lines: [
        "Safe paths? Huda has the map. East of here, then up, to the blue tent.",
        "I fix radios. If you find a battery, I will find you a radio."
    ]
};
