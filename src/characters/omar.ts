import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "./types.ts";
import { RAMI_LOOK } from "./rami.ts";

/** Children and teenagers of the camp, who run about: everyday clothes, each their own colour. */
export const OMAR_LOOK: AvatarConfig = { ...RAMI_LOOK, growthStage: "child", skinTone: "brown", topColor: "green", bottomColor: "grey" };

/** Where Omar is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const OMAR: PersonDef = {
    id: "omar",
    name: "Omar",
    look: OMAR_LOOK,
    place: "camp",
    indoors: true,
    x: 3,
    y: 8,
    facing: "right",
    run: true,
    roam: { x: 1, y: 6, width: 16, height: 3 }
};
