import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { RAMI_LOOK } from "../rami/profile.ts";

/** Children and teenagers of the camp, who run about: everyday clothes, each their own colour. */
export const OMAR_LOOK: AvatarConfig = { ...RAMI_LOOK, growthStage: "child", skinTone: "brown", topColor: "green", bottomColor: "grey" };

/** Where Omar is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const OMAR: PersonDef = {
    id: "omar",
    name: "Omar",
    look: OMAR_LOOK,
    place: "camp",
    x: 3,
    y: 8,
    facing: "right",
    run: true,
    schedule: SCHEDULE
};
