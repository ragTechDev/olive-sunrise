// What the player may choose for Nour, and the choice in use (docs/systems/player-choice.md). Only fixed options: a look is a value from a short
// list for each part, and a name is plain letters, so a save edited by hand can bring in no colour, image, token or markup.
import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import { NOUR_LOOK } from "./nour.ts";
import { NAME_MAX, NAME_PATTERN } from "./tuning.ts";

type Part = keyof AvatarConfig;

/** The values each part of her look may take. Today only her own: the customization screen will add more. */
export const LOOK_OPTIONS: Readonly<Partial<Record<Part, readonly unknown[]>>> = Object.fromEntries(
    Object.entries(NOUR_LOOK).map(([part, value]) => [part, [value]])
);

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

/** The look with every part from the fixed options: a part that is missing or not allowed takes the default. */
export const cleanLook = (look: unknown): AvatarConfig => {
    const given = look && typeof look === "object" ? (look as Record<string, unknown>) : {};
    const parts = Object.keys(NOUR_LOOK) as Part[];
    return Object.fromEntries(
        parts.map((part) => {
            const value = given[part];
            return [part, LOOK_OPTIONS[part]?.includes(value) ? value : NOUR_LOOK[part]];
        })
    ) as AvatarConfig;
};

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
