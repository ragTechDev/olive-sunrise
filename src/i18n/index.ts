// The game's languages (docs/systems/language.md). English is the words files as they are written, and is always there; another language is
// a file beside each one (`text.ar.ts` beside `text.ts`) giving the same exports in its own words, and a message it lacks shows in English.
// This module holds what is in use; `load.ts` finds the files in the build and loads only the chosen language's. No drawing and no words.
import { exportId, mapMessages, messagesOf, prefixOf } from "../story/messages.ts";

/** The languages the game can be read in: each named in its own script, so a player can find it whatever the current one is. */
export const LOCALES = {
    en: { name: "English", dir: "ltr" },
    ar: { name: "العربية", dir: "rtl" }
} as const;
export type Locale = keyof typeof LOCALES;
export const DEFAULT_LOCALE: Locale = "en";

export const isLocale = (value: unknown): value is Locale => typeof value === "string" && Object.hasOwn(LOCALES, value);

/** A words file, by its path under `src/`, and what it exports. */
export interface WordsFile {
    readonly path: string;
    readonly exports: Readonly<Record<string, unknown>>;
}

/** Each English words module's id prefix, and the id of each list and object in it, so they can be looked up by what they are. */
const prefixes = new Map<object, string>();
const ids = new WeakMap<object, string>();

let active: Locale = DEFAULT_LOCALE;
let table: ReadonlyMap<string, string> = new Map();
/** What has been put into the active language already, by id, so a line is translated once and not every frame. */
let cache = new Map<string, unknown>();

/** Makes an English words file known, so its words can be shown in another language. */
export function register(file: WordsFile): void {
    const prefix = prefixOf(file.path);
    prefixes.set(file.exports, prefix);
    for (const [name, value] of Object.entries(file.exports))
        mapMessages(
            value,
            exportId(prefix, name),
            (_, text) => text,
            (v, id) => ids.set(v, id)
        );
}

/** Shows the words of `locale` from now on, from its files (none for English). A message it does not give stays in English. */
export function use(locale: Locale, files: readonly WordsFile[] = []): void {
    const next = new Map<string, string>();
    for (const file of files) for (const [id, text] of messagesOf(prefixOf(file.path), file.exports).messages) next.set(id, text);
    active = locale;
    table = next;
    cache = new Map();
}

/** The language in use. */
export const locale = (): Locale => active;

/** The words for a message id in the language in use, or undefined if it gives none (then the English is shown). */
export const t = (id: string): string | undefined => table.get(id);

const translate = <T>(value: T, id: string): T => {
    if (table.size === 0) return value;
    if (!cache.has(id))
        cache.set(
            id,
            mapMessages(value, id, (at, english) => table.get(at) ?? english)
        );
    return cache.get(id) as T;
};

/** A line, a list of lines or anything else from a words file, in the language in use; what is not known is given back as it is. */
export function localized<T>(value: T): T {
    if (table.size === 0 || !value || typeof value !== "object") return value;
    const id = ids.get(value);
    return id === undefined ? value : translate(value, id);
}

/**
 * A words module as it reads in the language in use: `words(text).QUEST_ASK` is the quest line in the language chosen, and English where
 * there is no translation. Read it when the words are shown, not once when a file loads, so a change of language is seen.
 */
export function words<T extends object>(english: T): T {
    return new Proxy(english, {
        get(target, key) {
            const value: unknown = Reflect.get(target, key);
            const prefix = prefixes.get(target);
            if (table.size === 0 || typeof key !== "string" || prefix === undefined) return value;
            return translate(value, exportId(prefix, key));
        }
    });
}

/** The page follows the language: `<html lang dir>`. */
export function applyToPage(root: { lang: string; dir: string }, at: Locale = active): void {
    root.lang = at;
    root.dir = LOCALES[at].dir;
}
