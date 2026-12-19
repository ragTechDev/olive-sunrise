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

/** A conversation's line: whoever speaks, and the words. */
const isLine = (v: object): v is { text: string; choices?: unknown } => "speaker" in v && "text" in v;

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
 * Every message in a words file, by id. An empty string is not a message (Nour's beats with only a mark). `duplicates` lists any id
 * given twice, such as two sets of one person with the same `id`.
 */
export function messagesOf(prefix: string, exports: Readonly<Record<string, unknown>>) {
    const messages = new Map<string, Message>();
    const duplicates: string[] = [];
    const visit = (value: unknown, id: string) => {
        if (typeof value === "string") {
            if (value === "") return;
            if (messages.has(id)) duplicates.push(id);
            messages.set(id, value);
        } else if (Array.isArray(value)) {
            value.forEach((item, i) => visit(item, `${id}.${keyOf(item, i)}`));
        } else if (value && typeof value === "object") {
            if (isLine(value)) {
                visit(value.text, id);
                if (value.choices) visit(value.choices, `${id}.choices`);
                return;
            }
            for (const [key, inner] of Object.entries(value)) if (!NOT_WORDS.has(key)) visit(inner, `${id}.${key}`);
        }
    };
    for (const [name, value] of Object.entries(exports)) visit(value, unwrapped(prefix) ? prefix : `${prefix}.${name}`);
    return { messages, duplicates };
}
