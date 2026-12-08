import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import { FATHER_LOOK } from "./father/profile.ts";

/**
 * The two statesmen in the committee's newspaper, shaking hands: one from each land. Formal, everyday clothes (a shirt, a long
 * jacket-length top, trousers and shoes), in plain colours, and different from each other in the way they look. They appear only in the
 * picture, in sepia.
 */
export const STATESMEN: readonly [AvatarConfig, AvatarConfig] = [
    {
        ...FATHER_LOOK,
        skinTone: "medium",
        hairColor: "black",
        frontHairStyle: "centerPart",
        collar: "shirt",
        topLength: "long",
        sleeveLength: "long",
        topColor: "grey",
        bottomColor: "grey",
        shoeStyle: "shoes",
        shoeColor: "grey",
        bottomLength: "floor"
    },
    {
        ...FATHER_LOOK,
        skinTone: "tan",
        hairColor: "brown",
        frontHairStyle: "sideSwept",
        collar: "shirt",
        topLength: "long",
        sleeveLength: "long",
        topColor: "white",
        bottomColor: "blue",
        shoeStyle: "shoes",
        shoeColor: "grey",
        bottomLength: "floor"
    }
];
