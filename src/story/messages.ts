// Every message has an id, and the id is where it is written (docs/systems/language.md), so no list of ids is kept by hand: the words file's
// path under `src/` (`chapters/ch1/opening/errand/text.ts` is `ch1.opening.errand`), then the export's name, then the place in it: a line's
// number, an object's key, or the `id` of a set or an event in a list. A person's dialogue files are `npcs.<id>.anyday` and
// `npcs.<id>.moments`. No drawing and no words here: this only names them, so another language can be checked against English.
import type { Message } from "../content/types.ts";

/** Keys whose values name things rather than say anything (a speaker, a mark, a choice's value, an item's id): they are never translated. */
const NOT_WORDS = new Set(["id", "who", "speaker", "emote", "value", "skill", "when", "priority"]);

/** Whether a file under `src/` holds words: `text.ts` or `*.text.ts`, anything in `src/content/`, or a person's `dialogue/` files. */
export const isWordsFile = (path: string): boolean => {
    const p = path.replace(/\\/g, "/");
    return /(^|\/)(text|[\w-]+\.text)\.ts$/.test(p) || /(^|\/)src\/content\//.test(p) || /\/npcs\/[^/]+\/dialogue\/[^/]+\.ts$/.test(p);
};

/** The id a words file's messages start with, from its path (`.../src/systems/stamina/text.ts` is `systems.stamina`). */
export function prefixOf(path: string): string {
    const p = path
        .replace(/\\/g, "/")
        .replace(/^.*?(^|\/)src\//, "")
        .replace(/^chapters\//, "")
        .replace(/\/dialogue\//, "/")
        .replace(/(^|\/)text\.ts$/, "")
        .replace(/\.text\.ts$|\.ts$/, "");
    return p.split("/").filter(Boolean).join(".");
}

/** A person's dialogue file has one export, the list of lines or of sets, and its id is the file's own (`npcs.huda.moments`). */
const unwrapped = (prefix: string) => /^npcs\.[^.]+\.(anyday|moments)$/.test(prefix);

/** The plural forms a counted message may give (`Intl.PluralRules`): `{ one, other }` in English, all six in Arabic. */
const PLURAL_FORMS = ["zero", "one", "two", "few", "many", "other"] as const;
const isCounted = (v: object): v is Partial<Record<(typeof PLURAL_FORMS)[number], string>> =>
    "other" in v && Object.keys(v).every((k) => (PLURAL_FORMS as readonly string[]).includes(k));

/** The id of one export of a words file. */
export const exportId = (prefix: string, name: string): string => (unwrapped(prefix) ? prefix : `${prefix}.${name}`);

/**
 * A conversation's line: whoever speaks, the words and any choices, and nothing else (a notebook page has a `text` too, but also an `id` and
 * a `source`). A translation may give only the words, `{ text }`, and it is still the line.
 */
const LINE_KEYS = new Set(["speaker", "text", "emote", "choices"]);
const isLine = (v: object): v is { text: string; choices?: unknown } => "text" in v && Object.keys(v).every((k) => LINE_KEYS.has(k));

/**
 * A list's item is known by its own `id` where it has one (a set, an event), and a choice by its `value`, so adding one to the list does
 * not change the others' ids. Anything else is known by its place.
 */
const keyOf = (item: unknown, index: number): string | number => {
    if (!item || typeof item !== "object" || isLine(item)) return index;
    const { id, value } = item as { id?: unknown; value?: unknown };
    return typeof id === "string" ? id : typeof value === "string" ? value : index;
};

/**
 * The value with each message passed through `each`, which gives back the words to put in its place (the same words, or another
 * language's), rebuilt only where something changed. `seen` is told the id of every list and object on the way, so a value can later be
 * found by what it is rather than by name. An empty string is not a message (Nour's beats with only a mark).
 */
export function mapMessages<T>(
    value: T,
    id: string,
    each: (id: string, text: Message | undefined) => string | undefined,
    seen?: (value: object, id: string) => void
): T {
    if (typeof value === "string") return (value === "" ? value : (each(id, value) ?? value)) as T;
    if (!value || typeof value !== "object") return value;
    seen?.(value, id);
    if (isCounted(value)) {
        // Every plural form is asked for, not only the ones English has: Arabic has six where English has two.
        const out: Record<string, string> = {};
        for (const form of PLURAL_FORMS) {
            const text = each(`${id}.${form}`, value[form]);
            if (text !== undefined) out[form] = text;
        }
        return (PLURAL_FORMS.every((form) => out[form] === value[form]) ? value : out) as T;
    }
    let changed = false;
    const keep = <V>(before: V, after: V) => {
        if (after !== before) changed = true;
        return after;
    };
    if (Array.isArray(value)) {
        const out = value.map((item, i) => keep(item, mapMessages(item, `${id}.${keyOf(item, i)}`, each, seen)));
        return (changed ? out : value) as T;
    }
    const out: Record<string, unknown> = {};
    const line = isLine(value);
    for (const [key, inner] of Object.entries(value)) {
        const at = line
            ? key === "text"
                ? id
                : key === "choices"
                  ? `${id}.choices`
                  : undefined
            : NOT_WORDS.has(key)
              ? undefined
              : `${id}.${key}`;
        out[key] = at === undefined ? inner : keep(inner, mapMessages(inner, at, each, seen));
    }
    return (changed ? out : value) as T;
}

/**
 * Every message in a words file, by id. `duplicates` lists any id given twice, such as two sets of one person with the same `id`.
 */
export function messagesOf(prefix: string, exports: Readonly<Record<string, unknown>>) {
    const messages = new Map<string, Message>();
    const duplicates: string[] = [];
    const collect = (id: string, text: Message | undefined) => {
        if (text === undefined) return undefined;
        if (messages.has(id)) duplicates.push(id);
        messages.set(id, text);
        return text;
    };
    for (const [name, value] of Object.entries(exports)) mapMessages(value, exportId(prefix, name), collect);
    return { messages, duplicates };
}
