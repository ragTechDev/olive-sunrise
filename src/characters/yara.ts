import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "./types.ts";
import { SALMA_LOOK } from "./salma.ts";

export const YARA_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    growthStage: "child",
    skinTone: "light",
    topColor: "purple",
    hairAccessory: undefined,
    headscarfStyle: undefined,
    hairAccessoryColor: undefined
};

/** Where Yara is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const YARA: PersonDef = {
    id: "yara",
    name: "Yara",
    look: YARA_LOOK,
    place: "camp",
    x: 3,
    y: 10,
    facing: "up",
    run: true,
    roam: { x: 1, y: 9, width: 4, height: 6 },
    lines: ["I am the wind! Whoosh!", "Mind the ropes. I jumped over every one this morning."]
};
