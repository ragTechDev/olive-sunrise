import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef, Pose } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { SALMA_LOOK } from "../salma/profile.ts";
import { STAFF } from "../../places/medical-tent/spots.ts";

const AT_WORK: readonly Pose[] = [{ armPose: "work" }, { armPose: "work" }, { armPose: "down" }, { armPose: "work" }];

/** Zeina, a young nurse, in a teal tunic with a white scarf. */
export const ZEINA_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "auburn",
    skinTone: "tan",
    topColor: "teal",
    hairAccessoryColor: "white"
};

/** Where Zeina is in the game and what they say (docs/characters/zeina.md). Names and words are placeholders. */
export const ZEINA: PersonDef = {
    id: "zeina",
    name: "Zeina",
    look: ZEINA_LOOK,
    place: "medical",
    x: STAFF.zeina.x,
    y: STAFF.zeina.y,
    facing: STAFF.zeina.facing,
    idle: { frames: AT_WORK, ms: 900 },
    schedule: SCHEDULE
};
