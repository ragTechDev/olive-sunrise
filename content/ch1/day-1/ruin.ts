// Words only: what people say, what the quest line says, what is printed. Edit freely; the rules that use these live in `src/story/`.
import type { Line } from "@ragtechdev/pixel-engine";
import type { Page, Pick } from "../../../src/story/types.ts";

/** The first notebook page, unlocked by the first rubble cleared: Almanac entry A1 (docs/almanac/A1-rubble-reuse.md). */
export const NOTE_A1: Page = {
    id: "A1",
    text: "Tens of millions of tonnes of rubble, and only part of it can be reused. Every piece has to be checked first."
};

export const NOTE_BOOK: Page = { id: "book", text: "Chapter 4: Build it yourself. Underlined twice." };

export const ARRIVE: Line<Pick>[] = [
    { speaker: "Nour", text: "..." },
    { speaker: "Nour", text: "Our wall is still standing. That is a good place to begin." },
    { speaker: "Nour", text: "One piece at a time. We can do this." }
];

export const NOT_YET: Line<Pick>[] = [{ speaker: "Nour", text: "Not yet. Mother asked me to find our house first." }];

export const KETTLE: Line<Pick>[] = [
    { speaker: "Nour", text: "Still here. A little dented, like the rest of us, and still good for tea." }
];

export const BOOK: Line<Pick>[] = [
    { speaker: "Nour", text: "Chapter 4: Build it yourself. I underlined that twice." },
    { speaker: "Nour", text: "I was fifteen, and sure that anything could be mended with enough patience. I still believe it." }
];

export const SALMA: Line<Pick>[] = [
    { speaker: "Salma", text: "Nour! Is that a book?" },
    { speaker: "Nour", text: "It is my very old plan, from when I was fifteen." },
    {
        speaker: "Salma",
        text: "I have a keyboard. It's sitting in a box. Do you want it?",
        choices: [
            { label: "Yes. And thank you.", value: "warm" },
            { label: "Yes. Let's learn how it works together.", value: "teach" }
        ]
    }
];

export const SALMA_REPLY: Record<Pick, Line<Pick>[]> = {
    warm: [{ speaker: "Salma", text: "Here. It's yours." }],
    teach: [{ speaker: "Salma", text: "Deal! You'll show me?" }]
};

/** What the quest line says while Nour clears the rubble. */
export const questClearing = (cleared: number, goal: number): string =>
    `Clear ${goal} pieces of rubble: ${Math.min(cleared, goal)} of ${goal}.`;

/** What the quest line says once the book and the first part are found. */
export const QUEST_PARTS = "Find parts for a computer.";
