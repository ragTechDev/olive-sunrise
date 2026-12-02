import { createClock, createDialogue, type Clock, type Dialogue, type Line } from "@ragtechdev/pixel-engine";

/** How Nour answers Salma. Both are fine: neither is a wrong answer. */
export type Pick = "warm" | "teach";

/** Where Day 1 has got to. Each step opens the next, and no action can skip or undo one. */
export type Phase = "tea" | "clearing" | "parts";

export const RUBBLE_GOAL = 6;
/** The piece of rubble the book is under. */
export const BOOK_AT = 4;
export const PARTS_GOAL = 5;

/** A page in Nour's notebook. `source` is where the claim comes from, to be re-checked and date-stamped before the game ships (docs/07-almanac.md). */
export interface Page {
    readonly id: string;
    readonly text: string;
    readonly source?: string;
}

const NOTE_A1: Page = {
    id: "A1",
    text: "Tens of millions of tonnes of rubble, and only part of it can be reused. Every piece has to be checked first.",
    source: "https://www.ungeneva.org/en/news-media/news/2026/05/118642/gaza-reconstruction-envisages-building-islands-out-rubble"
};
const NOTE_BOOK: Page = { id: "book", text: "Chapter 4: Build it yourself. Underlined twice." };

const TEA: Line<Pick>[] = [
    { speaker: "Nour", text: "Tea first. It is always tea first." },
    { speaker: "Nour", text: "Nothing to run my work on. Fine. Let's clear a path." }
];
const BOOK: Line<Pick>[] = [
    { speaker: "Nour", text: "Chapter 4: Build it yourself. I underlined that twice." },
    { speaker: "Nour", text: "I was fifteen. I thought everything was a bug to fix." }
];
const SALMA: Line<Pick>[] = [
    { speaker: "Salma", text: "Nour! Is that a book?" },
    { speaker: "Nour", text: "It's a very old plan." },
    {
        speaker: "Salma",
        text: "I have a keyboard. It's sitting in a box. Do you want it?",
        choices: [
            { label: "Yes. And thank you.", value: "warm" },
            { label: "Only if you'll learn how it works.", value: "teach" }
        ]
    }
];
const SALMA_REPLY: Record<Pick, Line<Pick>[]> = {
    warm: [{ speaker: "Salma", text: "Here. It's yours." }],
    teach: [{ speaker: "Salma", text: "Deal. You'll show me?" }]
};
const TOO_EARLY: Line<Pick>[] = [{ speaker: "Nour", text: "Tea first." }];

/** What the game should draw or do after something happened. */
export type Outcome = "nothing" | "cleared" | "tea" | "locked";

export interface Story {
    readonly dialogue: Dialogue<Pick>;
    readonly clock: Clock;
    readonly phase: Phase;
    /** What the quest line says, or "" when there is no task. */
    readonly quest: string;
    readonly cleared: number;
    readonly parts: readonly string[];
    readonly pages: readonly Page[];
    /** The answer Nour gave Salma, once she has. */
    readonly answer: Pick | undefined;
    /** True while talking: the hero stands still. */
    readonly busy: boolean;
    /** The kettle was used. */
    tea(): Outcome;
    /** A piece of rubble in front of Nour was cleared. */
    rubble(): Outcome;
    update(dt: number): void;
}

export function createStory(): Story {
    const dialogue = createDialogue<Pick>({ speed: 45 });
    const clock = createClock({ dayLength: 240, hour: 6 });
    let phase: Phase = "tea";
    let cleared = 0;
    let parts: string[] = [];
    let pages: Page[] = [];
    let answer: Pick | undefined;
    // What happens when the line being said is finished, in order.
    let after: (() => void)[] = [];
    let wasActive = false;

    const say = (lines: Line<Pick>[], then?: () => void) => {
        after = then ? [then] : [];
        dialogue.start(lines);
    };
    const note = (page: Page) => {
        if (!pages.some((p) => p.id === page.id)) pages = [...pages, page];
    };

    const quest = () =>
        phase === "tea"
            ? "Make tea at the kettle."
            : phase === "clearing"
              ? `Clear ${RUBBLE_GOAL} pieces of rubble: ${Math.min(cleared, RUBBLE_GOAL)} of ${RUBBLE_GOAL}.`
              : "Find parts for a computer.";

    return {
        dialogue,
        clock,
        get phase() {
            return phase;
        },
        get quest() {
            return quest();
        },
        get cleared() {
            return cleared;
        },
        get parts() {
            return parts;
        },
        get pages() {
            return pages;
        },
        get answer() {
            return answer;
        },
        get busy() {
            return dialogue.active;
        },
        tea() {
            if (dialogue.active) return "nothing";
            if (phase !== "tea") {
                say([{ speaker: "Nour", text: "Hot, and it can wait. There is a path to clear." }]);
                return "nothing";
            }
            say(TEA, () => {
                phase = "clearing";
            });
            return "tea";
        },
        rubble() {
            if (dialogue.active) return "nothing";
            if (phase === "tea") {
                say(TOO_EARLY);
                return "locked";
            }
            cleared += 1;
            if (cleared === 1) note(NOTE_A1);
            if (cleared === BOOK_AT && phase === "clearing") {
                // The book, then Salma over the wall, then the keyboard: one quiet run of talk, not a crisis.
                say(BOOK, () => {
                    phase = "parts";
                    note(NOTE_BOOK);
                    say(SALMA, () => {
                        answer = dialogue.picks[dialogue.picks.length - 1];
                        const reply = SALMA_REPLY[answer ?? "warm"];
                        say(reply, () => {
                            parts = [...parts, "keyboard"];
                        });
                    });
                });
            }
            return "cleared";
        },
        update(dt) {
            clock.update(dt);
            dialogue.update(dt);
            // A line finishing is what moves the story on.
            if (wasActive && !dialogue.active) {
                const next = after;
                after = [];
                for (const run of next) run();
            }
            wasActive = dialogue.active;
        }
    };
}
