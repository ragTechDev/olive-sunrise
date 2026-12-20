// What Maryam says at a moment of the story, by when it applies (phase, hearts or hour: never a day number except for what the calendar schedules).
// The matching sets are heard first, most specific first, then what they say on any day (`anyday.ts`).
import type { DialogueSet } from "../../../content/types.ts";

const ARC = { chapter: 1 } as const;

export const moments: readonly DialogueSet[] = [
    {
        id: "flour-sack",
        who: "maryam",
        when: { ...ARC, phase: "errand" },
        lines: [
            "A map? I copied it onto this flour sack, look, the lines wobble. The committee's own went to Huda, in the blue tent. Go and ask her."
        ]
    },
    {
        id: "dust-scarf",
        who: "maryam",
        when: { ...ARC },
        lines: ["You are going to the house? Take a scarf for the dust."]
    }
];
