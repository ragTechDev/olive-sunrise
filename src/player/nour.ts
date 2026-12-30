import type { AvatarConfig } from "@ragtechdev/pixel-sprites";

/** Nour: a software engineer, in a loose olive tunic over trousers, a tucked headscarf and sturdy shoes. */
export const NOUR_LOOK: AvatarConfig = {
    skinTone: "tan",
    eyeColor: "dark",
    hairColor: "black",
    hairAccessory: "headscarf",
    headscarfStyle: "tucked",
    hairAccessoryColor: "teal",
    topStyle: "top",
    topLength: "tunic",
    sleeveLength: "long",
    collar: "round",
    tuck: "untucked",
    topColor: "green",
    bottomStyle: "pants",
    bottomLength: "ankle",
    bottomColor: "grey",
    shoeStyle: "shoes",
    shoeColor: "grey"
};

/** Her hair under the scarf, never drawn while she wears it: what the customization screen shows when the player takes the scarf off. */
export const NOUR_HAIR = {
    frontHairStyle: "centerPart",
    hairLength: "armpit",
    backHairStyle: "lowPonytailMiddle",
    hairDrape: "behindShoulder",
    hairTexture: "wavy",
    hairAccessory: "hairtie"
} as const satisfies AvatarConfig;
