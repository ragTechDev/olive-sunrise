// What the neighbours say in the opening arc, by when it applies. The matching sets are heard first, in turn, then what the person says on any
// day (`src/content/characters/`). A set is tied to where the story is (its phase, her hearts, the hour), never to a day number: the player
// sets the pace. Add an arc by copying this file to `src/content/ch1/<arc>/` and changing `ARC`.
import type { DialogueSet } from "../../types.ts";

const ARC = { chapter: 1 } as const;

export const CAMP_TALK: readonly DialogueSet[] = [
    {
        who: "mother",
        when: { ...ARC, phase: "errand" },
        lines: ["Ask the neighbours, Nour. Someone is keeping the committee's map."]
    },
    {
        who: "lina",
        when: { ...ARC },
        lines: ["Will you bring me something from the house? Anything. Even a spoon.", "Is the olive tree still there? Tell me it is!"]
    },
    {
        who: "sister",
        when: { ...ARC },
        lines: ["Mother says I have to wait until you are back. I am waiting very hard."]
    },
    {
        who: "father",
        when: { ...ARC },
        lines: [
            "The committee will mark the safe paths. Stay on them, my dear, and come home with good news!",
            "Come back before dark, and tell me what the wall looks like."
        ]
    },
    {
        who: "huda",
        when: { ...ARC },
        lines: ["Go on, the house is waiting."]
    },
    {
        who: "dalia",
        when: { ...ARC, phase: "errand" },
        lines: [
            "The committee's map? They gave it to someone to keep, but ask me who and I will only guess. Maryam copies everything: ask her."
        ]
    },
    {
        who: "rami",
        when: { ...ARC, phase: "errand" },
        lines: ["I saw Maryam bent over a flour sack with a pen. She said it was serious."]
    },
    {
        who: "yousef",
        when: { ...ARC, phase: "errand" },
        lines: [
            "Sit, sit. Nobody is in a hurry in the morning. A map, is it? Maryam copied one, and it wobbles. Huda has the real one, they say."
        ]
    },
    {
        who: "layla",
        when: { ...ARC, phase: "errand" },
        lines: ["The safe paths? Huda has the real one. Colours, Nour: blue, yellow, red. Find the blue tent and you are there."]
    },
    {
        who: "sami",
        when: { ...ARC, phase: "errand" },
        lines: ["Safe paths? Huda has the map. East of here, then up, to the blue tent."]
    },
    {
        who: "mazen",
        when: { ...ARC },
        lines: ["The station is free to anyone with something to charge. The sun does not send a bill."]
    },
    {
        who: "maryam",
        when: { ...ARC, phase: "errand" },
        lines: [
            "A map? I copied it onto this flour sack, look, the lines wobble. The committee's own went to Huda, in the blue tent. Go and ask her."
        ]
    },
    {
        who: "maryam",
        when: { ...ARC },
        lines: ["You are going to the house? Take a scarf for the dust."]
    },
    {
        who: "tala",
        when: { ...ARC },
        lines: ["Going to the house? Can you look for my skipping rope? It was blue."]
    },
    {
        who: "karim",
        when: { ...ARC },
        lines: ["If the house needs a strong back, I have two. Ask me."]
    },
    {
        who: "hana",
        when: { ...ARC },
        lines: ["Wait, are you really going to the old street? Take a photo in your head for me."]
    }
];
