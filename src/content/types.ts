// The shapes the words are written in. `src/content/` imports nothing from outside itself, so the words can be edited without reading the rules.

/** How Nour answers Salma. Both are fine: neither is a wrong answer. */
export type Pick = "warm" | "teach";

/** Where Day 1 has got to. Each step opens the next, and no action can skip or undo one. */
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
    readonly day?: number;
    /** One phase of the day, or several. */
    readonly phase?: Phase | readonly Phase[];
}

/** What one person says in turn when `when` holds, on top of what they say on any day (`src/content/characters/`). */
export interface DialogueSet {
    /** The person's id (`PersonDef.id`). */
    readonly who: string;
    readonly when?: When;
    readonly lines: readonly string[];
}
