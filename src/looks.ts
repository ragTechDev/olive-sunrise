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

/** Nour's two younger sisters: dresses to the floor, one with a scarf and one without. */
export const SISTER_LOOKS: readonly AvatarConfig[] = [
    { ...SALMA_LOOK, skinTone: "tan", hairAccessoryColor: "pink", topColor: "yellow" },
    { ...SALMA_LOOK, skinTone: "tan", hairAccessory: undefined, headscarfStyle: undefined, hairAccessoryColor: undefined, topColor: "red" }
];

/** Huda, the neighbour with the map, in a blue dress and a white scarf. */
export const HUDA_LOOK: AvatarConfig = { ...SALMA_LOOK, skinTone: "light", topColor: "blue", hairAccessoryColor: "white" };

/** Who looks like what, by the name a line of dialogue gives its speaker: the dialogue box shows them above it. */
export const LOOK_OF: Readonly<Record<string, AvatarConfig>> = {
    Nour: NOUR_LOOK,
    Salma: SALMA_LOOK,
    Mother: MOTHER_LOOK,
    Father: FATHER_LOOK,
    Lina: SISTER_LOOKS[0]!,
    Huda: HUDA_LOOK
};
