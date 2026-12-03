import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "./types.ts";
import { RAMI_LOOK } from "./rami.ts";

export const KARIM_LOOK: AvatarConfig = {
    ...RAMI_LOOK,
    growthStage: "teen",
    skinTone: "tan",
    topColor: "blue",
    bottomColor: "grey",
    sleeveLength: "long"
};

/** Where Karim is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const KARIM: PersonDef = {
    id: "karim",
    name: "Karim",
    look: KARIM_LOOK,
    place: "camp",
    x: 12,
    y: 13,
    facing: "left",
    run: true,
    roam: { x: 9, y: 13, width: 8, height: 3 },
    lines: ["I am not racing them. I am just walking fast. For fun.", "If the house needs a strong back, I have two. Ask me."]
};
