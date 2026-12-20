// What Lina says at a moment of the story, by when it applies (phase, hearts or hour: never a day number except for what the calendar schedules).
// The matching sets are heard first, most specific first, then what they say on any day (`anyday.ts`).
import type { DialogueSet } from "../../../content/types.ts";

const ARC = { chapter: 1 } as const;

export const moments: readonly DialogueSet[] = [
    {
        id: "bring-something",
        who: "lina",
        when: { ...ARC },
        lines: ["Will you bring me something from the house? Anything. Even a spoon.", "Is the olive tree still there? Tell me it is!"]
    }
];
