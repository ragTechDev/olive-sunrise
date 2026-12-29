import type { Line } from "@ragtechdev/pixel-engine";
import type { Emote } from "@ragtechdev/pixel-sprites";

// The shapes the words are written in. `src/content/` imports nothing from outside itself, so the words can be edited without reading the rules.

/**
 * Words to show, in one language. A `{name}` in it is filled when it is shown: `{player}` is her name, and a message that takes numbers names
 * them (`{found} of {goal}`). Its id is where it is written, the words file's path and the export's name (docs/systems/language.md), so no
 * list of ids is kept by hand.
 */
export type Message = string;

/** A message that changes with a count: a form for each plural category the language has (`Intl.PluralRules`); `other` is always given. */
export type Counted = { readonly other: Message } & { readonly [K in Exclude<Intl.LDMLPluralRule, "other">]?: Message };

/**
 * What a language's file gives for an English export (`text.ar.ts` beside `text.ts`): the same shape, any part of it. A line may give only
 * its `text`; a choice keeps its `value` and a dialogue set its `id`, which name them. What it leaves out stays English:
 * `export const QUEST_ASK: Translated<typeof EN.QUEST_ASK> = "..."`, with `import type * as EN from "./text.ts"`.
 */
export type Translated<T> = T extends string
    ? string
    : T extends readonly (infer U)[]
      ? readonly Translated<U>[]
      : T extends object
        ? { readonly [K in keyof T]?: Translated<T[K]> }
        : T;

/** Words that are not the same on a touch screen as with a keyboard: which buttons to press. A message, or lines of a conversation. */
export interface ByInput<T = Message> {
    readonly touch: T;
    readonly keys: T;
}

/** The marks Nour answers with, drawn above her head: she never speaks in a box. */
export type NourEmote = Extract<Emote, "question" | "exclamation" | "idea" | "love" | "sparkle_eyes" | "sleepy" | "gloom">;

/**
 * One beat of a conversation: a neighbour's words, or Nour's reply. Nour has no words in a box, as in most games: her beat is
 * `{ speaker: "nour", text: "", emote }`, which closes the box for a moment and shows the mark over her head. What she thinks goes in her notebook.
 */
export type Talk = Line<Pick> & { readonly emote?: NourEmote };

/** What Nour picks at a choice: how she answers Salma ("warm" or "teach", neither a wrong answer), or what she does in a trade. */
export type Pick = "warm" | "teach" | "swap" | "eat" | "keep" | "sell" | "no" | "open" | "later" | "sleep";

/** Where the opening arc has got to. Each step opens the next, and no action can skip or undo one. */
export type Phase = "tent" | "errand" | "map" | "walk" | "clearing" | "parts";

/**
 * A page in Nour's notebook. `source` is where the claim comes from, to be re-checked and date-stamped before the game ships
 * (docs/almanac/README.md).
 */
export interface Page {
    readonly id: string;
    readonly text: string;
    readonly source?: string;
}

/**
 * The committee's pamphlet, as printed. It is friendly to everyone and names no one who gave or took anything: the news is that Oliveland
 * begins to rebuild.
 */
/** Her old programming book, opened as two facing pages. */
export interface Book {
    readonly title: string;
    readonly chapter: string;
    readonly heading: string;
    /** The left page, then the right page. */
    readonly left: readonly string[];
    readonly right: readonly string[];
    /** A systems diagram on the left page: boxes in a row, each pointing to the next, and its caption. */
    readonly diagram: { readonly nodes: readonly string[]; readonly caption: string };
    /** A drawing of a computer on the right page, and its caption. */
    readonly picture: { readonly caption: string };
    /** In her own pencil, in the margin of each page. */
    readonly leftNote: string;
    readonly rightNote: string;
    /** The page numbers. */
    readonly leftPage: string;
    readonly rightPage: string;
}

export interface Pamphlet {
    readonly masthead: string;
    readonly headline: string;
    readonly subhead: string;
    readonly paragraphs: readonly string[];
    readonly footer: string;
    /** Under the picture of the statesmen of the two lands shaking hands. */
    readonly caption: string;
}

/** When a set of lines applies. Leave a key out and it applies to any value of it; a set with more keys is more specific and is heard first. */
export interface When {
    readonly chapter?: number;
    /** A day count: only for what the calendar schedules, never to gate the story (the player sets the pace). */
    readonly day?: number;
    /** One step of the arc, or several. */
    readonly phase?: Phase | readonly Phase[];
    /** At least this many hearts with the person speaking. */
    readonly hearts?: number;
    /** The hours it applies in, from the first (included) to the second (excluded). */
    readonly hours?: readonly [number, number];
    /** What must be the case in the story (`FLAGS` in `src/story/flags.ts`, for example "aid-open"); a name with a leading "!" must not be. */
    readonly state?: readonly string[];
}

/** What one person says in turn when `when` holds, on top of what they say on any day (`dialogue/anyday.ts` in their folder under `src/npcs/`). */
export interface DialogueSet {
    /**
     * A short name for the set, unique among the person's sets (`"ask-maryam"`). With the person's folder it makes the set's message id,
     * `npcs.<folder>.moments.<id>`, and its lines are `.lines.0`, `.lines.1`...: rename it and every translation of it must be renamed too.
     */
    readonly id: string;
    /** The person's id (`PersonDef.id`). */
    readonly who: string;
    readonly when?: When;
    /** Which is heard first when several sets apply: higher first, whatever their `when` asks for (default 0). Equal ones go by how specific `when` is, then by the order written. */
    readonly priority?: number;
    readonly lines: readonly Message[];
}

/** A neighbour Nour builds trust with: the hearts system (docs/systems/relationships.md). */
export interface Friend {
    readonly id: string;
    readonly name: string;
}

/** What a heart event gives: an item (some of it), a skill, or both. */
export interface Reward {
    readonly item?: { readonly id: string; readonly count: number };
    readonly skill?: string;
}

/**
 * A special scene that opens once a neighbour trusts Nour enough: it happens once, the next time she speaks to them after `afterHour`
 * (so it is never missed, only waited for), and ends with a reward and a notebook page.
 */
export interface HeartEvent {
    readonly id: string;
    readonly who: string;
    readonly hearts: number;
    readonly afterHour: number;
    readonly lines: Talk[];
    readonly note: Page;
    readonly reward: Reward;
}

/** A card shown in the middle of the screen when Nour is given something or an achievement is unlocked: no speaker, no portrait. */
export interface Notice {
    readonly title: Message;
    readonly text?: Message;
    /** The name of what she has received, for a receipt: shown on a ribbon like a place's name on the world map, with a starburst behind the picture. */
    readonly item?: Message;
    /** A picture for it: "map", or the id of a thing she can carry. */
    readonly icon?: string;
}
