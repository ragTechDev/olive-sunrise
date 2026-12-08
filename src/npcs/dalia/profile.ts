import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef, Pose } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { SALMA_LOOK } from "../salma/profile.ts";

const WORRYING: readonly Pose[] = [{}, {}, { emote: "sweatdrop" }, {}, {}, {}, {}];

/** Neighbours in the camp: different ages, builds and colours, all in everyday modest clothes. */
export const DALIA_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "brown",
    skinTone: "tan",
    topColor: "teal",
    hairAccessoryColor: "grey",
    tuck: "onePiece"
};

/** Where Dalia is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const DALIA: PersonDef = {
    id: "dalia",
    name: "Dalia",
    look: DALIA_LOOK,
    place: "camp",
    x: 8,
    y: 6,
    facing: "down",
    idle: { frames: WORRYING, ms: 1100 },
    schedule: SCHEDULE
};
