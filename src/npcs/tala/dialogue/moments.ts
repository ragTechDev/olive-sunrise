// What Tala says at a moment of the story, by when it applies (phase, hearts or hour: never a day number except for what the calendar schedules).
// The matching sets are heard first, most specific first, then what they say on any day (`anyday.ts`).
import type { DialogueSet } from "../../../content/types.ts";

const ARC = { chapter: 1 } as const;

export const moments: readonly DialogueSet[] = [
    {
        id: "skipping-rope",
        who: "tala",
        when: { ...ARC },
        lines: ["Going to the house? Can you look for my skipping rope? It was blue."]
    }
];
