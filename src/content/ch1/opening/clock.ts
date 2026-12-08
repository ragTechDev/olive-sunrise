// Words and numbers only: how long the first day lasts, when the light goes, and what Nour says about it. The rules that use them are in `src/story/`.
import type { Talk } from "../../types.ts";

/** The hour the day starts at, the hour the sun sets, and the hour it is wholly dark. The clock runs through the dusk and holds in the dark until Nour sleeps: no timer ends the day on her. */
export const SUNRISE = 6;
export const SUNSET = 19;
export const DARK = 21;
/** From this hour the light turns gold and the give-out closes. */
export const DUSK = 17.5;
/** Hours a trip between the camp and Fig Lane takes: the way is long, and the clock moves on while she is on it. */
export const TRAVEL_HOURS = 1;
/** Seconds the day lasts from sunrise to sunset: about fifteen minutes of play. The clock's whole day is 24 hours of it. */
export const DAY_SECONDS = Math.round(((15 * 60) / (SUNSET - SUNRISE)) * 24);

/** Said once at seven, as the sun goes: her own thoughts, in a box with her face (she is alone, not in a talk with anyone). */
export const DUSK_LINES: Talk[] = [
    { speaker: "nour", text: "The light is going. Mother will be watching the door. I should head home before the street is dark." }
];
/** She tries to lie down before the evening: her own thought. */
export const NOT_SLEEPY: Talk[] = [{ speaker: "nour", text: "It is too early to sleep. There is still light, and still work." }];

/** Once it is dark every action but the map and the bed is turned down in her own words, one after another. */
export const TOO_DARK: readonly Talk[][] = [
    [{ speaker: "nour", text: "", emote: "sleepy" }],
    [{ speaker: "nour", text: "", emote: "gloom" }],
    [{ speaker: "nour", text: "", emote: "sleepy" }]
];
