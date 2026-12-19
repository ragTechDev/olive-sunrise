// What Yousef says at a moment of the story, by when it applies (phase, hearts or hour: never a day number except for what the calendar schedules).
// The matching sets are heard first, most specific first, then what they say on any day (`anyday.ts`).
import type { DialogueSet } from "../../../content/types.ts";

const ARC = { chapter: 1 } as const;

export const moments: readonly DialogueSet[] = [
    {
        id: "sit-sit",
        who: "yousef",
        when: { ...ARC, phase: "errand" },
        lines: [
            "Sit, sit. Nobody is in a hurry in the morning. A map, is it? Maryam copied one, and it wobbles. Huda has the real one, they say."
        ]
    }
];
