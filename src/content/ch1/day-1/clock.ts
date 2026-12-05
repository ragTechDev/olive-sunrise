// Words and numbers only: how long Day 1 lasts, when the light goes, and what Nour says about it. The rules that use them are in `src/story/`.
import type { Line } from "@ragtechdev/pixel-engine";
import type { Pick } from "../../types.ts";

/** The hour the day starts at, and the hour the sun sets. The clock holds at sunset until Nour sleeps: no timer ends the day on her. */
export const SUNRISE = 6;
export const SUNSET = 19;
/** From this hour the light turns gold and Nour says it is time to go back. */
export const DUSK = 17.5;
/** Seconds the day lasts from sunrise to sunset: about fifteen minutes of play. The clock's whole day is 24 hours of it. */
export const DAY_SECONDS = Math.round(((15 * 60) / (SUNSET - SUNRISE)) * 24);

/** Said once as the light starts to go. */
export const DUSK_LINES: Line<Pick>[] = [
    { speaker: "Nour", text: "The light is going. I should make my way back to the tent before I lose the path." }
];

/** After sunset every action is turned down in her own words, one after another. */
export const TOO_DARK: readonly Line<Pick>[][] = [
    [{ speaker: "Nour", text: "It is too dark. I can't do it." }],
    [{ speaker: "Nour", text: "I can't see what I am doing. Not in the dark." }],
    [{ speaker: "Nour", text: "Too dark for that. Tomorrow, with the light." }]
];
