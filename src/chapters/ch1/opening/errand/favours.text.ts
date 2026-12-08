// Words only: Sami's battery and Mazen's solar station (the second favour for the camp), and Mazen's first heart event.
import type { Line } from "@ragtechdev/pixel-engine";
import type { HeartEvent, Pick, Talk } from "../../../../content/types.ts";

/** Sami asks Nour to take his radio's battery to Mazen. */
export const SAMI_BATTERY: Talk[] = [
    { speaker: "nour", text: "", emote: "question" },
    { speaker: "sami", text: "Yousef sent you, did he? That old man tells the whole camp my troubles, and then calls it kindness." },
    {
        speaker: "sami",
        text: "It is the radio. Quiet as a stone since Tuesday. The battery needs the sun, and the only sun worth having is at Mazen's station, south by the teal tent."
    },
    {
        speaker: "sami",
        text: "I would go myself, but I promised to mind the water line. Would you take the battery to him? Tell him it is mine."
    },
    { speaker: "nour", text: "", emote: "exclamation" },
    { speaker: "sami", text: "Mind the corners. It is the only one I have." }
];

/** Sami, while Nour is carrying the battery. */
export const SAMI_WAIT: Line<Pick>[] = [{ speaker: "sami", text: "Mazen is at the station, south by the teal tent. Look for the panels." }];

/** Nour gives Mazen the battery: he shows her the station and gives back her phone. */
export const MAZEN_STATION: Talk[] = [
    { speaker: "nour", text: "", emote: "question" },
    {
        speaker: "mazen",
        text: "Sami's battery? Everything needs the sun here. Put it on the hub, there. The panels drink all day and give it back to anyone who leaves something on the shelf."
    },
    { speaker: "mazen", text: "A few hours, and it will be strong again. Sami will have his radio before dark." },
    {
        speaker: "mazen",
        text: "And you. I have been keeping something for you. Your phone. It came to me flat, and it has been on my shelf, charging. Here."
    }
];

/** The phone has landed in Nour's hands: she is glad of it, and Mazen tells her where to charge it. */
export const MAZEN_PHONE: Talk[] = [
    { speaker: "nour", text: "", emote: "sparkle_eyes" },
    { speaker: "mazen", text: "Nothing is lost on my shelf. When it runs low, leave it here and let the sun do the rest." },
    { speaker: "nour", text: "", emote: "love" }
];

/** Mazen's heart event: from half a heart (a first chat and a sale), once the afternoon has begun. */
export const MAZEN_BATTERY_EVENT: HeartEvent = {
    id: "mazen-battery",
    who: "mazen",
    hearts: 0.5,
    afterHour: 16,
    lines: [
        { speaker: "mazen", text: "Come here, {player}. You carry batteries about like loaves. Let me show you how to read one." },
        { speaker: "nour", text: "", emote: "question" },
        {
            speaker: "mazen",
            text: "Hold it up. Full is firm and warm. Flat is light and cold. Tap it and listen: a battery tells the truth if you let it."
        },
        { speaker: "mazen", text: "Take this too: a good length of copper wire. You will want it for whatever you are building." },
        { speaker: "nour", text: "", emote: "love" }
    ],
    note: {
        id: "mazen-battery",
        text: "Mazen taught me to read a battery: firm and warm is full, light and cold is flat. He gave me a length of copper wire."
    },
    reward: { item: { id: "copper-wire", count: 1 }, skill: "read-battery" }
};
