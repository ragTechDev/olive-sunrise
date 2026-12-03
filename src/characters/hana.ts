import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "./types.ts";
import { SALMA_LOOK } from "./salma.ts";

export const HANA_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    growthStage: "teen",
    skinTone: "medium",
    topColor: "teal",
    hairAccessoryColor: "yellow"
};

/** Where Hana is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const HANA: PersonDef = {
    id: "hana",
    name: "Hana",
    look: HANA_LOOK,
    place: "camp",
    x: 13,
    y: 6,
    facing: "down",
    run: true,
    roam: { x: 4, y: 8, width: 12, height: 2 },
    lines: ["Wait, are you really going to the old street? Take a photo in your head for me.", "Do not tell Karim I raced him. I won."]
};
