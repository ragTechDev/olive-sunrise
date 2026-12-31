import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PersonDef, Pose } from "../types.ts";
import { SCHEDULE } from "./schedule.ts";
import { SALMA_LOOK } from "../salma/profile.ts";
import { followsPlayer, NATURAL_HAIR, type FamilyColours, type FamilyHair } from "../family.ts";

const FOLDING: readonly Pose[] = [{ armPose: "work" }, { armPose: "work" }, { armPose: "carry" }, { armPose: "work" }, { armPose: "work" }];

/** Nour's mother: a long dress to the floor, a loose grey headscarf, sandals. Beside a player without a headscarf she wears none (`../family.ts`). */
export const MOTHER_LOOK: AvatarConfig = {
    ...SALMA_LOOK,
    skinTone: "tan",
    hairAccessoryColor: "grey",
    topColor: "purple",
    shoeColor: "grey"
};

/** Her hair when she goes without the scarf: to the shoulder, parted in the middle, wavy, and tied low to her right with a grey tie, which shows from every side. */
export const MOTHER_HAIR: FamilyHair = {
    frontHairStyle: "centerPart",
    hairLength: "shoulder",
    backHairStyle: "lowPonytailRight",
    hairTexture: "wavy",
    hairAccessory: "hairtie"
};

/** The player's colours she takes: every natural one. Beside a dyed pink or blue she keeps her own black. */
export const MOTHER_COLOURS: FamilyColours = { takes: NATURAL_HAIR };

const motherLook = followsPlayer({ ...MOTHER_LOOK, bodyPose: "sitFloor", legs: "crossed" }, MOTHER_HAIR, MOTHER_COLOURS);

/** Where Mother is in the game and what they say (docs/characters/). Names and words are placeholders. */
export const MOTHER: PersonDef = {
    id: "mother",
    name: "Hala",
    // Read each time: it follows the player's choice of a headscarf.
    get look() {
        return motherLook();
    },
    place: "tent",
    x: 3,
    y: 2,
    facing: "down",
    idle: { frames: FOLDING, ms: 900 },
    schedule: SCHEDULE
};
