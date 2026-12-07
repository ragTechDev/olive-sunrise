// What the neighbours say on Day 1, by when it applies. The matching sets are heard first, in turn, then what the person says on any day
// (`src/content/characters/`). Add a day by copying this file to `day-2/` and changing `DAY`.
import type { DialogueSet } from "../../types.ts";

const DAY = { chapter: 1, day: 1 } as const;

export const CAMP_TALK: readonly DialogueSet[] = [
    {
        who: "mother",
        when: { ...DAY, phase: "errand" },
        lines: ["Ask the neighbours, Nour. Someone is keeping the committee's map."]
    },
    {
        who: "lina",
        when: { ...DAY },
        lines: ["Will you bring me something from the house? Anything. Even a spoon.", "Is the olive tree still there? Tell me it is!"]
    },
    {
        who: "sister",
        when: { ...DAY },
        lines: ["Mother says I have to wait until you are back. I am waiting very hard."]
    },
    {
        who: "father",
        when: { ...DAY },
        lines: [
            "The committee will mark the safe paths. Stay on them, my dear, and come home with good news!",
            "Come back before dark, and tell me what the wall looks like."
        ]
    },
    {
        who: "huda",
        when: { ...DAY },
        lines: ["Go on, the house is waiting."]
    },
    {
        who: "dalia",
        when: { ...DAY, phase: "errand" },
        lines: [
            "The committee's map? They gave it to someone to keep, but ask me who and I will only guess. Maryam copies everything: ask her."
        ]
    },
    {
        who: "rami",
        when: { ...DAY, phase: "errand" },
        lines: ["I saw Maryam bent over a flour sack with a pen. She said it was serious."]
    },
    {
        who: "yousef",
        when: { ...DAY, phase: "errand" },
        lines: [
            "Sit, sit. Nobody is in a hurry in the morning. A map, is it? Maryam copied one, and it wobbles. Huda has the real one, they say."
        ]
    },
    {
        who: "layla",
        when: { ...DAY, phase: "errand" },
        lines: ["The safe paths? Huda has the real one. Colours, Nour: blue, yellow, red. Find the blue tent and you are there."]
    },
    {
        who: "sami",
        when: { ...DAY, phase: "errand" },
        lines: ["Safe paths? Huda has the map. East of here, then up, to the blue tent."]
    },
    {
        who: "mazen",
        when: { ...DAY },
        lines: ["The station is free to anyone with something to charge. The sun does not send a bill."]
    },
    {
        who: "maryam",
        when: { ...DAY, phase: "errand" },
        lines: [
            "A map? I copied it onto this flour sack, look, the lines wobble. The committee's own went to Huda, in the blue tent. Go and ask her."
        ]
    },
    {
        who: "maryam",
        when: { ...DAY },
        lines: ["You are going to the house? Take a scarf for the dust."]
    },
    {
        who: "tala",
        when: { ...DAY },
        lines: ["Going to the house? Can you look for my skipping rope? It was blue."]
    },
    {
        who: "karim",
        when: { ...DAY },
        lines: ["If the house needs a strong back, I have two. Ask me."]
    },
    {
        who: "hana",
        when: { ...DAY },
        lines: ["Wait, are you really going to the old street? Take a photo in your head for me."]
    }
];
