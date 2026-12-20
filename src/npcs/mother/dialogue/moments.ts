// What Mother says at a moment of the story, by when it applies (phase, hearts or hour: never a day number except for what the calendar schedules).
// The matching sets are heard first, most specific first, then what they say on any day (`anyday.ts`).
import type { DialogueSet } from "../../../content/types.ts";

const ARC = { chapter: 1 } as const;

export const moments: readonly DialogueSet[] = [
    {
        id: "ask-neighbours",
        who: "mother",
        when: { ...ARC, phase: "errand" },
        lines: ["Ask the neighbours, {player}. Someone is keeping the committee's map."]
    }
];
