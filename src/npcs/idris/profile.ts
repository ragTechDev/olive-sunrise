import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef, Pose } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { SALMA_LOOK } from "../salma/profile.ts";
import { STAFF } from "../../places/medical-tent/spots.ts";

const AT_WORK: readonly Pose[] = [{ armPose: "work" }, { armPose: "work" }, { armPose: "down" }, { armPose: "work" }];

/** Dr. Idris, the doctor of the medical tent, in a long white coat over his clothes. */
export const IDRIS_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "black",
    skinTone: "medium",
    topColor: "white",
    hairAccessoryColor: "white"
};

/** Where Idris is in the game and what they say (docs/characters/idris.md). Names and words are placeholders. */
export const IDRIS: PersonDef = {
    id: "idris",
    name: "Idris",
    look: IDRIS_LOOK,
    place: "medical",
    x: STAFF.idris.x,
    y: STAFF.idris.y,
    facing: STAFF.idris.facing,
    idle: { frames: AT_WORK, ms: 900 },
    schedule: SCHEDULE
};
