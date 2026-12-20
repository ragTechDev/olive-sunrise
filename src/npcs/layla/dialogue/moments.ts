// What Layla says at a moment of the story, by when it applies (phase, hearts or hour: never a day number except for what the calendar schedules).
// The matching sets are heard first, most specific first, then what they say on any day (`anyday.ts`).
import type { DialogueSet } from "../../../content/types.ts";

const ARC = { chapter: 1 } as const;

export const moments: readonly DialogueSet[] = [
    {
        id: "blue-tent",
        who: "layla",
        when: { ...ARC, phase: "errand" },
        lines: ["The safe paths? Huda has the real one. Colours, {player}: blue, yellow, red. Find the blue tent and you are there."]
    }
];
