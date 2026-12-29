// What the player may choose for Nour, and the choice in use (docs/systems/player-choice.md). Only fixed options: a look is one option from a short
// list for each row (`LOOK_ROWS`), and a name is plain letters, so a save edited by hand can bring in no colour, image, token or markup.
import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import { NOUR_LOOK } from "./nour.ts";
import { LOOK_ROWS, NAME_MAX, NAME_PATTERN, type LookRow, type LookRowId } from "./tuning.ts";

export { LOOK_ROWS, type LookRow, type LookRowId };

/** Which option each row of her look has, by option id. Only ever held while choosing: what is kept is the look it makes. */
export type LookPick = Readonly<Record<LookRowId, string>>;

/** Every row at its first option: today's Nour. */
export const DEFAULT_PICK: LookPick = Object.fromEntries(LOOK_ROWS.map((row) => [row.id, row.options[0].id])) as LookPick;

const rowOf = (id: LookRowId): LookRow => LOOK_ROWS.find((row) => row.id === id) as LookRow;
const optionOf = (row: LookRow, id: unknown) => row.options.find((option) => option.id === id) ?? row.options[0];

/** The look a pick makes: her default look with each row's option laid over it. An option that does not exist is the row's default. */
export const lookOf = (pick: Partial<Record<LookRowId, unknown>> = {}): AvatarConfig =>
    LOOK_ROWS.reduce<AvatarConfig>((look, row) => ({ ...look, ...optionOf(row, pick[row.id]).parts }), { ...NOUR_LOOK });

/** The pick a look was made from: for each row, the option whose every part the look has, or the row's default when none matches. */
export const pickOf = (look: unknown): LookPick => {
    const given = look && typeof look === "object" ? (look as Record<string, unknown>) : {};
    return Object.fromEntries(
        LOOK_ROWS.map((row) => {
            const match = row.options.find((option) => Object.entries(option.parts).every(([part, value]) => given[part] === value));
            return [row.id, (match ?? row.options[0]).id];
        })
    ) as LookPick;
};

/** The next or the previous option of a row (`by` is +1 or -1), going round at the ends. */
export const stepPick = (pick: LookPick, id: LookRowId, by: number): LookPick => {
    const options = rowOf(id).options;
    const at = Math.max(
        0,
        options.findIndex((option) => option.id === pick[id])
    );
    return { ...pick, [id]: options[(at + by + options.length * 2) % options.length].id };
};

/** Whether a row changes anything with the rest of the pick (trousers have a colour only when she wears trousers). */
export const rowApplies = (pick: LookPick, id: LookRowId): boolean => {
    const needs = rowOf(id).needs;
    return !needs || needs.options.includes(pick[needs.row]);
};

/** What the player chose. A part left out is the default: her look today, and the names in the language in use. */
export interface PlayerChoice {
    readonly look?: AvatarConfig;
    readonly name?: string;
    readonly camp?: string;
}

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
 * The choice from what the screen holds: the look, and both names as typed. A name left at its default (`defaults`, in the language in
 * use) is not stored, so it follows the language.
 */
export const confirmChoice = (
    look: AvatarConfig,
    typed: { readonly name: string; readonly camp: string },
    defaults: { readonly name: string; readonly camp: string }
): Confirmed => {
    const problems = { name: nameProblem(typed.name), camp: nameProblem(typed.camp) };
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
            look: cleanLook(look),
            ...(name && name !== defaults.name ? { name } : {}),
            ...(camp && camp !== defaults.camp ? { camp } : {})
        }
    };
};

/**
 * The look made again from the fixed options: each row takes the option the look has, or its default when it has none, so a typed colour,
 * a part no row offers or a mix of two options is dropped.
 */
export const cleanLook = (look: unknown): AvatarConfig => lookOf(pickOf(look));

/** A choice read from anywhere (a save), cleaned: what is not allowed is left out, so it falls back to the default. */
export const cleanChoice = (choice: unknown): PlayerChoice => {
    const given = choice && typeof choice === "object" ? (choice as Record<string, unknown>) : {};
    const name = cleanName(given.name);
    const camp = cleanName(given.camp);
    return { look: cleanLook(given.look), ...(name ? { name } : {}), ...(camp ? { camp } : {}) };
};

let current: PlayerChoice = {};

/** The choice in use. */
export const playerChoice = (): PlayerChoice => current;

/** Puts a choice in use, cleaned first; nothing (or `{}`) is the defaults. */
export const setPlayerChoice = (choice: unknown = {}): void => {
    current = cleanChoice(choice);
};

/** Her look now. */
export const playerLook = (): AvatarConfig => current.look ?? NOUR_LOOK;
