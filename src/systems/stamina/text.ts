// What is said about her strength (docs/systems/stamina.md). Words only.
import type { Talk } from "../../content/types.ts";

/**
 * She comes to the next morning, on the cot in the medical tent, the day gone: a mark, then Hiba the nurse (who is by the cot) says where she is and
 * what to do next time. Nour answers with marks, as with any neighbour.
 */
export const WAKE: Talk[] = [
    { speaker: "nour", text: "", emote: "sleepy" },
    {
        speaker: "hiba",
        text: "There you are. Sami and two of the boys carried you in yesterday, grey as ash. You slept straight through to morning."
    },
    { speaker: "nour", text: "", emote: "gloom" },
    {
        speaker: "hiba",
        text: "Yes, the day is gone. It happens to everyone who forgets to eat. Have this bread, slowly, and next time sit down when your arms first go heavy."
    },
    { speaker: "nour", text: "", emote: "love" }
];

/** Worn out over days: heavy work waits for a night's sleep. */
export const WORN_OUT: Talk[] = [
    { speaker: "nour", text: "", emote: "gloom" },
    { speaker: "nour", text: "My head is too heavy for this today. A night's sleep first." }
];

/** When the acting of a state is over, she says a few words alone, in her box: short and warm, and a hint of what to do and what may come. */
export const AFTER: Record<"tired" | "worn" | "spent" | "weary" | "drained", Talk[]> = {
    tired: [{ speaker: "nour", text: "Whew. I am slowing down. Something to eat would help." }],
    worn: [{ speaker: "nour", text: "My arms are heavy. A few more piles and I will drop. I should eat before that." }],
    spent: [
        {
            speaker: "nour",
            text: "One more and I will faint. They would carry me to the medical tent, and the whole day would be gone. Eat first."
        }
    ],
    weary: [{ speaker: "nour", text: "Too many hard days in a row. A good night's sleep will clear my head." }],
    drained: [{ speaker: "nour", text: "No more heavy work today. Home, and sleep. Tomorrow I can start again." }]
};
