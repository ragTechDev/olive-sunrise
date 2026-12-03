import type { AvatarConfig } from "@ragtechdev/pixel-sprites";

/**
 * How the people on this street dress, as avatar parameters. The clothes are everyday and modest, chosen for the work of the story (long
 * sleeves and trousers for clearing rubble, closed shoes, a scarf against the dust and sun) in earthy, faded colours, the way people wear
 * what they have. They are not a costume: nobody here wears the same thing, and Nour's and Salma's looks are only the first two.
 * Change a look here and the game, and its tests, follow.
 */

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

/** Salma: a neighbour, in a long-sleeved dress to the floor, a white headscarf worn loose and sandals. */
export const SALMA_LOOK: AvatarConfig = {
    skinTone: "medium",
    eyeColor: "brown",
    hairColor: "black",
    hairAccessory: "headscarf",
    headscarfStyle: "throwback",
    hairAccessoryColor: "white",
    topStyle: "top",
    topLength: "tunic",
    sleeveLength: "long",
    collar: "round",
    tuck: "onePiece",
    topColor: "orange",
    bottomStyle: "pants",
    bottomLength: "floor",
    shoeStyle: "sandals",
    shoeColor: "grey"
};

/** Nour's mother: a long dress to the floor, a loose grey headscarf, sandals. */
export const MOTHER_LOOK: AvatarConfig = { ...SALMA_LOOK, skinTone: "tan", hairAccessoryColor: "grey", topColor: "purple", shoeColor: "grey" };

/** Nour's father: short black hair, a long-sleeved shirt over trousers and closed shoes. */
export const FATHER_LOOK: AvatarConfig = {
    skinTone: "tan",
    eyeColor: "dark",
    hairColor: "black",
    frontHairStyle: "sideSwept",
    hairLength: "ear",
    hairAccessory: "none",
    topStyle: "top",
    topLength: "hip",
    sleeveLength: "long",
    collar: "round",
    tuck: "untucked",
    topColor: "blue",
    bottomStyle: "pants",
    bottomLength: "ankle",
    bottomColor: "grey",
    shoeStyle: "shoes",
    shoeColor: "grey"
};

/** Nour's two younger sisters: Lina is a teenager in a scarf and Rana a child with her hair loose, both in dresses to the floor. */
export const SISTER_LOOKS: readonly AvatarConfig[] = [
    { ...SALMA_LOOK, growthStage: "teen", skinTone: "tan", hairAccessoryColor: "pink", topColor: "yellow" },
    { ...SALMA_LOOK, growthStage: "child", skinTone: "tan", hairAccessory: undefined, headscarfStyle: undefined, hairAccessoryColor: undefined, topColor: "red" }
];

/** Huda, the neighbour with the map, in a blue dress and a white scarf. */
export const HUDA_LOOK: AvatarConfig = { ...SALMA_LOOK, skinTone: "light", topColor: "blue", hairAccessoryColor: "white" };

/** Neighbours in the camp: different ages, builds and colours, all in everyday modest clothes. */
export const DALIA_LOOK: AvatarConfig = { ...SALMA_LOOK, skinTone: "tan", topColor: "teal", hairAccessoryColor: "grey", tuck: "onePiece" };
export const RAMI_LOOK: AvatarConfig = {
    skinTone: "medium", eyeColor: "brown", hairColor: "black", frontHairStyle: "bangs", hairLength: "ear", hairAccessory: "none",
    topStyle: "top", topLength: "regular", sleeveLength: "short", collar: "round", tuck: "untucked", topColor: "red",
    bottomStyle: "pants", bottomLength: "ankle", bottomColor: "grey", shoeStyle: "shoes", shoeColor: "grey"
};
export const YOUSEF_LOOK: AvatarConfig = { ...FATHER_LOOK, skinTone: "brown", hairColor: "grey", topColor: "white", bottomColor: "grey" };
export const LAYLA_LOOK: AvatarConfig = { ...SALMA_LOOK, skinTone: "light", topColor: "pink", hairAccessoryColor: "purple" };
export const SAMI_LOOK: AvatarConfig = { ...FATHER_LOOK, skinTone: "medium", topColor: "green", frontHairStyle: "centerPart" };
export const MARYAM_LOOK: AvatarConfig = { ...SALMA_LOOK, skinTone: "deep", topColor: "yellow", hairAccessoryColor: "white" };

/** Children and teenagers of the camp, who run about: everyday clothes, each their own colour. */
export const OMAR_LOOK: AvatarConfig = { ...RAMI_LOOK, growthStage: "child", skinTone: "brown", topColor: "green", bottomColor: "grey" };
export const TALA_LOOK: AvatarConfig = { ...SALMA_LOOK, growthStage: "child", skinTone: "deep", topColor: "orange", hairAccessory: undefined, headscarfStyle: undefined, hairAccessoryColor: undefined };
export const YARA_LOOK: AvatarConfig = { ...SALMA_LOOK, growthStage: "child", skinTone: "light", topColor: "purple", hairAccessory: undefined, headscarfStyle: undefined, hairAccessoryColor: undefined };
export const KARIM_LOOK: AvatarConfig = { ...RAMI_LOOK, growthStage: "teen", skinTone: "tan", topColor: "blue", bottomColor: "grey", sleeveLength: "long" };
export const HANA_LOOK: AvatarConfig = { ...SALMA_LOOK, growthStage: "teen", skinTone: "medium", topColor: "teal", hairAccessoryColor: "yellow" };

/** Who looks like what, by the name a line of dialogue gives its speaker: the dialogue box shows them above it. */
export const LOOK_OF: Readonly<Record<string, AvatarConfig>> = {
    Nour: NOUR_LOOK,
    Salma: SALMA_LOOK,
    Mother: MOTHER_LOOK,
    Father: FATHER_LOOK,
    Lina: SISTER_LOOKS[0]!,
    Rana: SISTER_LOOKS[1]!,
    Huda: HUDA_LOOK,
    Dalia: DALIA_LOOK,
    Rami: RAMI_LOOK,
    Yousef: YOUSEF_LOOK,
    Layla: LAYLA_LOOK,
    Sami: SAMI_LOOK,
    Maryam: MARYAM_LOOK,
    Omar: OMAR_LOOK,
    Tala: TALA_LOOK,
    Yara: YARA_LOOK,
    Karim: KARIM_LOOK,
    Hana: HANA_LOOK
};

/**
 * The two statesmen in the committee's newspaper, shaking hands: one from each land. Formal, everyday clothes (a shirt, a long jacket-length top, trousers and
 * shoes), in plain colours, and different from each other in the way they look. They appear only in the picture, in sepia.
 */
export const STATESMEN: readonly [AvatarConfig, AvatarConfig] = [
    { ...FATHER_LOOK, skinTone: "medium", hairColor: "black", frontHairStyle: "centerPart", collar: "shirt", topLength: "long", sleeveLength: "long", topColor: "grey", bottomColor: "grey", shoeStyle: "shoes", shoeColor: "grey", bottomLength: "floor" },
    { ...FATHER_LOOK, skinTone: "tan", hairColor: "brown", frontHairStyle: "sideSwept", collar: "shirt", topLength: "long", sleeveLength: "long", topColor: "white", bottomColor: "blue", shoeStyle: "shoes", shoeColor: "grey", bottomLength: "floor" }
];
