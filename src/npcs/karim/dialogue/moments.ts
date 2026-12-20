// What Karim says at a moment of the story, by when it applies (phase, hearts or hour: never a day number except for what the calendar schedules).
// The matching sets are heard first, most specific first, then what they say on any day (`anyday.ts`).
import type { DialogueSet } from "../../../content/types.ts";

const ARC = { chapter: 1 } as const;

export const moments: readonly DialogueSet[] = [
    {
        id: "strong-back",
        who: "karim",
        when: { ...ARC },
        lines: ["If the house needs a strong back, I have two. Ask me."]
    }
];
