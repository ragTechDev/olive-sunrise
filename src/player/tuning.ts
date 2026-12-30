// The numbers of the player's choice (docs/systems/player-choice.md): who the player may be, the fixed looks the kit can draw, and the limits of a
// name.
import { backHairStyles, clothesPalettes, collars, eyePalettes, hairPalettes, skinPalettes } from "@ragtechdev/pixel-sprites";

/** The longest name, in letters (code points), for Nour and for the camp. */
export const NAME_MAX = 16;

/** A name: letters of any script (Latin, Arabic), with spaces, apostrophes and hyphens only between them. */
export const NAME_PATTERN = /^[\p{L}\p{M}](?:[\p{L}\p{M} '’-]*[\p{L}\p{M}])?$/u;

/** Who the player is: a woman (she), a man (he) or gender-fluid (they). The words follow it (`PRONOUNS` in `text.ts`). Nour is a woman. */
export const GENDERS = ["woman", "man", "fluid"] as const;
export type Gender = (typeof GENDERS)[number];
export const DEFAULT_GENDER: Gender = "woman";

/** The tabs of the customization screen. */
export const LOOK_TABS = ["body", "hair", "clothes"] as const;
export type LookTab = (typeof LOOK_TABS)[number];

/** What a control of the customization screen sets. Most are one field of the kit's `AvatarConfig`; `scarf` and `tie` share `hairAccessory`. */
export type LookControlId =
    | "skin"
    | "eyes"
    | "scarf"
    | "scarfStyle"
    | "hairLength"
    | "hairFront"
    | "hairBack"
    | "hairDrape"
    | "hairTexture"
    | "hairColor"
    | "tie"
    | "accessoryColor"
    | "collar"
    | "sleeves"
    | "topLength"
    | "tuck"
    | "topColor"
    | "bottom"
    | "skirtShape"
    | "bottomLength"
    | "bottomColor"
    | "shoes"
    | "shoeColor";

/**
 * A control: its tab, whether it is a `slider` (values in order, short to long) or `step` arrows, and every value it may take, all the kit's own
 * ids and palette names. `covered` is what it may take under a headscarf: the modest range (long sleeves, a top past the hips, a bottom to the
 * ankle). With no headscarf every value is the player's to choose.
 */
export interface LookControl {
    readonly id: LookControlId;
    readonly tab: LookTab;
    readonly kind: "step" | "slider";
    readonly values: readonly string[];
    readonly covered?: readonly string[];
}

const COLOURS = Object.keys(clothesPalettes);

/** Every control, in the order shown. Nothing here lets her go without a top or a bottom; the rest is what the kit draws. */
export const LOOK_CONTROLS: readonly LookControl[] = [
    { id: "skin", tab: "body", kind: "step", values: Object.keys(skinPalettes) },
    { id: "eyes", tab: "body", kind: "step", values: Object.keys(eyePalettes) },

    { id: "scarf", tab: "hair", kind: "step", values: ["on", "off"] },
    { id: "scarfStyle", tab: "hair", kind: "step", values: ["tucked", "throwback"] },
    { id: "hairLength", tab: "hair", kind: "slider", values: ["bald", "ear", "chin", "shoulder", "armpit", "midBack"] },
    { id: "hairFront", tab: "hair", kind: "step", values: ["centerPart", "bangs", "sideSwept"] },
    { id: "hairBack", tab: "hair", kind: "step", values: Object.keys(backHairStyles) },
    { id: "hairDrape", tab: "hair", kind: "step", values: ["overShoulder", "behindShoulder", "overAndBehindShoulder"] },
    { id: "hairTexture", tab: "hair", kind: "step", values: ["straight", "wavy", "curly", "coiled"] },
    { id: "hairColor", tab: "hair", kind: "step", values: Object.keys(hairPalettes) },
    { id: "tie", tab: "hair", kind: "step", values: ["none", "hairtie", "scrunchie", "bow"] },
    { id: "accessoryColor", tab: "hair", kind: "step", values: COLOURS },

    {
        id: "collar",
        tab: "clothes",
        kind: "step",
        values: Object.keys(collars),
        covered: ["round", "shirt", "polo", "henley", "mock", "turtleneck"]
    },
    { id: "sleeves", tab: "clothes", kind: "slider", values: ["none", "cap", "short", "long"], covered: ["long"] },
    {
        id: "topLength",
        tab: "clothes",
        kind: "slider",
        values: ["crop", "short", "regular", "long", "hip", "tunic"],
        covered: ["hip", "tunic"]
    },
    { id: "tuck", tab: "clothes", kind: "step", values: ["untucked", "tucked", "onePiece"] },
    { id: "topColor", tab: "clothes", kind: "step", values: COLOURS },
    { id: "bottom", tab: "clothes", kind: "step", values: ["pants", "skirt"] },
    { id: "skirtShape", tab: "clothes", kind: "step", values: ["flowing", "pleated", "pencil"] },
    {
        id: "bottomLength",
        tab: "clothes",
        kind: "slider",
        values: ["short", "knee", "calf", "ankle", "floor"],
        covered: ["ankle", "floor"]
    },
    { id: "bottomColor", tab: "clothes", kind: "step", values: COLOURS },
    { id: "shoes", tab: "clothes", kind: "step", values: ["shoes", "sandals", "boots", "none"] },
    { id: "shoeColor", tab: "clothes", kind: "step", values: COLOURS }
];

/**
 * Where each gender starts, laid over Nour's look, so the player who picks one sees someone they might be before changing anything. Skin and eyes
 * are never part of it: they stay as the player set them.
 */
export const GENDER_START: Readonly<Record<Gender, Readonly<Partial<Record<LookControlId, string>>>>> = {
    woman: {},
    man: {
        scarf: "off",
        hairLength: "ear",
        hairFront: "sideSwept",
        hairTexture: "straight",
        collar: "shirt",
        topLength: "hip",
        topColor: "blue",
        bottom: "pants",
        bottomColor: "grey"
    },
    fluid: {
        scarf: "off",
        hairLength: "chin",
        hairFront: "bangs",
        hairBack: "looseBlunt",
        hairTexture: "wavy",
        collar: "henley",
        topColor: "teal",
        bottomColor: "grey"
    }
};
