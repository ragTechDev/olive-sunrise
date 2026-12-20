// What Father says at a moment of the story, by when it applies (phase, hearts or hour: never a day number except for what the calendar schedules).
// The matching sets are heard first, most specific first, then what they say on any day (`anyday.ts`).
import type { DialogueSet } from "../../../content/types.ts";

const ARC = { chapter: 1 } as const;

export const moments: readonly DialogueSet[] = [
    {
        id: "send-off",
        who: "father",
        when: { ...ARC },
        lines: [
            "The committee will mark the safe paths. Stay on them, my dear, and come home with good news!",
            "Come back before dark, and tell me what the wall looks like."
        ]
    }
];
