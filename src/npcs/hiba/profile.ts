import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef, Pose } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { SALMA_LOOK } from "../salma/profile.ts";
import { STAFF } from "../../places/medical-tent/spots.ts";

const AT_WORK: readonly Pose[] = [{ armPose: "work" }, { armPose: "work" }, { armPose: "down" }, { armPose: "work" }];

/** Hiba, a nurse, in a white tunic and a white headscarf. */
export const HIBA_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    hairColor: "brown",
    skinTone: "light",
    topColor: "white",
    hairAccessoryColor: "white"
};

/** Where Hiba is in the game and what they say (docs/characters/hiba.md). Names and words are placeholders. */
export const HIBA: PersonDef = {
    id: "hiba",
    name: "Hiba",
    look: HIBA_LOOK,
    place: "medical",
    x: STAFF.hiba.x,
    y: STAFF.hiba.y,
    facing: STAFF.hiba.facing,
    idle: { frames: AT_WORK, ms: 900 },
    schedule: SCHEDULE
};
