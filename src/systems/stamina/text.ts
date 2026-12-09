// What is said about her strength (docs/systems/stamina.md). Words only.
import type { Talk } from "../../content/types.ts";

/** She comes to, a moment after passing out: a mark, then a few words in her box. */
export const WAKE: Talk[] = [
    { speaker: "nour", text: "", emote: "sleepy" },
    { speaker: "nour", text: "Oh. The ground, again. I will eat something and go slower." }
];

/** Worn out over days: heavy work waits for a night's sleep. */
export const WORN_OUT: Talk[] = [
    { speaker: "nour", text: "", emote: "gloom" },
    { speaker: "nour", text: "My head is too heavy for this today. A night's sleep first." }
];
