// What the player may choose, and the choice in use (docs/systems/player-choice.md). Only fixed options: a look is one value per control of the
// customization screen (`LOOK_CONTROLS`), every one the kit's own, and a name is plain letters, so a save edited by hand can bring in no colour,
// image, token or markup. Under a headscarf the clothes keep to the modest range; without one, every value is the player's to choose.
import {
    backHairStylesFor,
    collarHasSleeves,
    hairAccessoryApplies,
    hairDrapeApplies,
    isMiddlePonytail,
    topMeetsBottom,
    type AvatarConfig,
    type BackHairStyle,
    type Collar,
    type HairLength,
    type TopLength
} from "@ragtechdev/pixel-sprites";
import { NOUR_HAIR, NOUR_LOOK } from "./nour.ts";
import {
    DEFAULT_GENDER,
    GENDER_START,
    GENDERS,
    LOOK_CONTROLS,
    LOOK_TABS,
    NAME_MAX,
    NAME_PATTERN,
    type Gender,
    type LookControl,
    type LookControlId,
    type LookTab
} from "./tuning.ts";

export { DEFAULT_GENDER, GENDERS, LOOK_CONTROLS, LOOK_TABS, type Gender, type LookControl, type LookControlId, type LookTab };

/** The value each control has, by id. Only ever held while choosing: what is kept is the look it makes. */
export type LookPick = Readonly<Record<LookControlId, string>>;

const controlOf = (id: LookControlId): LookControl => LOOK_CONTROLS.find((c) => c.id === id) as LookControl;

/** What a control reads in a look: the kit field it stands for (a piece colour left out follows `clothesColor`). */
const read = (config: object, id: LookControlId): unknown => {
    const look = config as Record<string, unknown>;
    const colour = (field: string) => look[field] ?? look.clothesColor;
    const scarf = look.hairAccessory === "headscarf";
    switch (id) {
        case "skin":
            return look.skinTone;
        case "eyes":
            return look.eyeColor;
        case "scarf":
            return scarf ? "on" : look.hairAccessory === undefined ? undefined : "off";
        case "scarfStyle":
            return look.headscarfStyle;
        case "hairLength":
            return look.hairLength;
        case "hairFront":
            return look.frontHairStyle;
        case "hairBack":
            return look.backHairStyle;
        case "hairDrape":
            return look.hairDrape;
        case "hairTexture":
            return look.hairTexture;
        case "hairColor":
            return look.hairColor;
        case "tie":
            return scarf ? undefined : look.hairAccessory;
        case "accessoryColor":
            return colour("hairAccessoryColor");
        case "collar":
            return look.collar;
        case "sleeves":
            return look.sleeveLength;
        case "topLength":
            return look.topLength;
        case "tuck":
            return look.tuck;
        case "topColor":
            return colour("topColor");
        case "bottom":
            return look.bottomStyle;
        case "skirtShape":
            return look.skirtShape;
        case "bottomLength":
            return look.bottomLength;
        case "bottomColor":
            return colour("bottomColor");
        case "shoes":
            return look.shoeStyle;
        case "shoeColor":
            return colour("shoeColor");
    }
};

const valid = (control: LookControl, value: unknown): string | undefined =>
    typeof value === "string" && control.values.includes(value) ? value : undefined;

/** Nour as she is: her look, and her hair under the scarf for when the player takes it off. */
export const DEFAULT_PICK: LookPick = Object.fromEntries(
    LOOK_CONTROLS.map((c) => [c.id, valid(c, read(NOUR_LOOK, c.id)) ?? valid(c, read(NOUR_HAIR, c.id)) ?? c.values[0]])
) as LookPick;

/** The values a control may take now, given the controls before it (`pick` holds what they have in effect). */
const allowedIn = (pick: LookPick, control: LookControl): readonly string[] => {
    let values = pick.scarf === "on" && control.covered ? control.covered : control.values;
    if (control.id === "hairBack") {
        const fit = backHairStylesFor(pick.hairLength as HairLength) as readonly string[];
        values = values.filter((v) => fit.includes(v));
    }
    return values;
};

/** A value a control may take, or the nearest one it may (by place on a slider, the first on arrows). */
const settle = (control: LookControl, allowed: readonly string[], value: string): string => {
    if (allowed.includes(value)) return value;
    if (control.kind !== "slider") return allowed[0];
    const at = control.values.indexOf(value);
    return allowed.reduce((best, v) => (Math.abs(control.values.indexOf(v) - at) < Math.abs(control.values.indexOf(best) - at) ? v : best));
};

/** The pick as it takes effect: each control settled to what it may take, in order, so the hair style follows the length chosen above it. */
export const effectivePick = (pick: LookPick): LookPick => {
    const out: Record<string, string> = { ...DEFAULT_PICK, ...pick };
    for (const control of LOOK_CONTROLS) out[control.id] = settle(control, allowedIn(out as LookPick, control), out[control.id]);
    return out as LookPick;
};

/** The values a control may take with the rest of the pick, in order. */
export const allowedValues = (pick: LookPick, id: LookControlId): readonly string[] => allowedIn(effectivePick(pick), controlOf(id));

/** Whether a control changes anything with the rest of the pick (hair under a headscarf, the trousers' colour under a dress). */
export const controlApplies = (pick: LookPick, id: LookControlId): boolean => {
    const e = effectivePick(pick);
    const covered = e.scarf === "on";
    const length = e.hairLength as HairLength;
    const tieApplies = !covered && hairAccessoryApplies(length, e.hairBack as BackHairStyle);
    const tuckApplies = topMeetsBottom(e.topLength as TopLength);
    switch (id) {
        case "scarfStyle":
            return covered;
        case "hairLength":
            return !covered;
        case "hairFront":
        case "hairTexture":
        case "hairColor":
            return !covered && length !== "bald";
        case "hairBack":
            return !covered && allowedIn(e, controlOf("hairBack")).length > 1;
        case "hairDrape":
            return !covered && hairDrapeApplies(length) && !isMiddlePonytail(e.hairBack as BackHairStyle);
        case "tie":
            return tieApplies;
        case "accessoryColor":
            return covered || (tieApplies && e.tie !== "none");
        case "sleeves":
            return collarHasSleeves(e.collar as Collar);
        case "tuck":
            return tuckApplies;
        case "skirtShape":
            return e.bottom === "skirt";
        case "bottomColor":
            return !(tuckApplies && e.tuck === "onePiece");
        case "shoeColor":
            return e.shoes !== "none";
        default:
            return true;
    }
};

/** The look a pick makes. Only the fields that show are set, so Nour's own pick makes exactly `NOUR_LOOK`. */
export const lookOf = (pick: Partial<Record<LookControlId, unknown>> = {}): AvatarConfig => {
    const given = Object.fromEntries(LOOK_CONTROLS.map((c) => [c.id, valid(c, pick[c.id]) ?? DEFAULT_PICK[c.id]])) as unknown as LookPick;
    const e = effectivePick(given);
    const applies = (id: LookControlId) => controlApplies(e, id);
    const hair: AvatarConfig =
        e.scarf === "on"
            ? ({ hairAccessory: "headscarf", headscarfStyle: e.scarfStyle, hairAccessoryColor: e.accessoryColor } as AvatarConfig)
            : ({
                  frontHairStyle: e.hairFront,
                  hairLength: e.hairLength,
                  backHairStyle: e.hairBack,
                  ...(applies("hairDrape") ? { hairDrape: e.hairDrape } : {}),
                  hairTexture: e.hairTexture,
                  hairAccessory: applies("tie") ? e.tie : "none",
                  ...(applies("accessoryColor") ? { hairAccessoryColor: e.accessoryColor } : {})
              } as AvatarConfig);
    return {
        skinTone: e.skin,
        eyeColor: e.eyes,
        hairColor: e.hairColor,
        ...hair,
        topStyle: "top",
        topLength: e.topLength,
        ...(applies("sleeves") ? { sleeveLength: e.sleeves } : {}),
        collar: e.collar,
        tuck: applies("tuck") ? e.tuck : "untucked",
        topColor: e.topColor,
        bottomStyle: e.bottom,
        ...(e.bottom === "skirt" ? { skirtShape: e.skirtShape } : {}),
        bottomLength: e.bottomLength,
        ...(applies("bottomColor") ? { bottomColor: e.bottomColor } : {}),
        shoeStyle: e.shoes,
        shoeColor: e.shoeColor
    } as AvatarConfig;
};

/** The pick a look was made from: each control's value in the look, or Nour's when the look has none the control may take. */
export const pickOf = (look: unknown): LookPick => {
    const given = look && typeof look === "object" ? (look as Record<string, unknown>) : {};
    return Object.fromEntries(LOOK_CONTROLS.map((c) => [c.id, valid(c, read(given, c.id)) ?? DEFAULT_PICK[c.id]])) as LookPick;
};

/** The next or the previous value a control may take (`by` is +1 or -1), going round at the ends. */
export const stepPick = (pick: LookPick, id: LookControlId, by: number): LookPick => {
    const e = effectivePick(pick);
    const allowed = allowedValues(pick, id);
    const at = Math.max(0, allowed.indexOf(e[id]));
    return { ...pick, [id]: allowed[(at + by + allowed.length * 2) % allowed.length] };
};

/** A control set to a value, if it may take it now; else the pick as it was. */
export const setPick = (pick: LookPick, id: LookControlId, value: string): LookPick =>
    allowedValues(pick, id).includes(value) ? { ...pick, [id]: value } : pick;

/** Where a gender starts: Nour's look with that gender's start laid over it, keeping the skin and eyes of `pick`. */
export const startPick = (gender: Gender, pick: LookPick = DEFAULT_PICK): LookPick => ({
    ...DEFAULT_PICK,
    ...GENDER_START[gender],
    skin: pick.skin,
    eyes: pick.eyes
});

/** Whether two looks are the same, whatever order their fields are in. */
export const sameLook = (a: AvatarConfig, b: AvatarConfig): boolean => {
    const key = (look: AvatarConfig) => JSON.stringify(Object.entries(look).sort(([x], [y]) => (x < y ? -1 : 1)));
    return key(a) === key(b);
};

/** The pick on changing gender: the new gender's start if the player had not changed the old one's, otherwise what they made, untouched. */
export const pickForGender = (pick: LookPick, from: Gender, to: Gender): LookPick =>
    sameLook(lookOf(pick), lookOf(startPick(from, pick))) ? startPick(to, pick) : pick;

/** What the player chose. A part left out is the default: Nour as she is, and the names in the language in use. */
export interface PlayerChoice {
    readonly look?: AvatarConfig;
    readonly gender?: Gender;
    readonly name?: string;
    readonly camp?: string;
}

export const isGender = (value: unknown): value is Gender => typeof value === "string" && (GENDERS as readonly string[]).includes(value);

/** The name as it would be kept, or undefined if it is not allowed (empty, too long, or a character a name may not hold). */
export const cleanName = (name: unknown): string | undefined => {
    if (typeof name !== "string") return undefined;
    const trimmed = name.trim().replace(/\s+/g, " ");
    return [...trimmed].length <= NAME_MAX && NAME_PATTERN.test(trimmed) ? trimmed : undefined;
};

/** Why a name typed on the screen cannot be kept: nothing in it, more letters than `NAME_MAX`, or a character a name may not hold. */
export type NameProblem = "empty" | "long" | "letters";

/** What is wrong with a name as typed, or undefined if it can be kept (the same test as `cleanName`, told apart for the message). */
export const nameProblem = (name: string): NameProblem | undefined => {
    const trimmed = name.trim().replace(/\s+/g, " ");
    if (trimmed === "") return "empty";
    if ([...trimmed].length > NAME_MAX) return "long";
    return NAME_PATTERN.test(trimmed) ? undefined : "letters";
};

/** What the screen hands over on Begin: the choice to put in use, or what is wrong with each name. Nothing is kept until both are right. */
export type Confirmed =
    | { readonly ok: true; readonly choice: PlayerChoice }
    | { readonly ok: false; readonly problems: { readonly name?: NameProblem; readonly camp?: NameProblem } };

/**
 * The choice from what the screen holds: the look and gender (`chosen`), and the names as typed. `typed.name` is left out while Nour is
 * chosen, as her name is the story's. A name left at its default (`defaults`, in the language in use) is not stored, so it follows the
 * language.
 */
export const confirmChoice = (
    chosen: Pick<PlayerChoice, "look" | "gender">,
    typed: { readonly name?: string; readonly camp: string },
    defaults: { readonly name: string; readonly camp: string }
): Confirmed => {
    const problems = { name: typed.name === undefined ? undefined : nameProblem(typed.name), camp: nameProblem(typed.camp) };
    if (problems.name || problems.camp)
        return {
            ok: false,
            problems: { ...(problems.name ? { name: problems.name } : {}), ...(problems.camp ? { camp: problems.camp } : {}) }
        };
    const name = cleanName(typed.name);
    const camp = cleanName(typed.camp);
    return {
        ok: true,
        choice: {
            ...(chosen.look ? { look: cleanLook(chosen.look) } : {}),
            ...(isGender(chosen.gender) ? { gender: chosen.gender } : {}),
            ...(name && name !== defaults.name ? { name } : {}),
            ...(camp && camp !== defaults.camp ? { camp } : {})
        }
    };
};

/** The look made again from the fixed values: a typed colour, a part no control offers or a value the kit does not have is dropped. */
export const cleanLook = (look: unknown): AvatarConfig => lookOf(pickOf(look));

/** A choice read from anywhere (a save), cleaned: what is not allowed is left out, so it falls back to the default. */
export const cleanChoice = (choice: unknown): PlayerChoice => {
    const given = choice && typeof choice === "object" ? (choice as Record<string, unknown>) : {};
    const name = cleanName(given.name);
    const camp = cleanName(given.camp);
    return {
        look: cleanLook(given.look),
        ...(isGender(given.gender) && given.gender !== DEFAULT_GENDER ? { gender: given.gender } : {}),
        ...(name ? { name } : {}),
        ...(camp ? { camp } : {})
    };
};

/** Whether a choice is Nour as she is: her look and a woman. Her name is the story's, so it is not part of this. */
export const isNour = (choice: PlayerChoice | undefined): boolean =>
    !choice || ((choice.gender ?? DEFAULT_GENDER) === DEFAULT_GENDER && sameLook(cleanLook(choice.look), NOUR_LOOK));

let current: PlayerChoice = {};

/** The choice in use. */
export const playerChoice = (): PlayerChoice => current;

/** Puts a choice in use, cleaned first; nothing (or `{}`) is the defaults. */
export const setPlayerChoice = (choice: unknown = {}): void => {
    current = cleanChoice(choice);
};

/** Their look now. */
export const playerLook = (): AvatarConfig => current.look ?? NOUR_LOOK;

/** Their gender now, which the words follow. */
export const playerGender = (): Gender => current.gender ?? DEFAULT_GENDER;
