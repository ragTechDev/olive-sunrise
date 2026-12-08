// Numbers only: the tuning for this part of the game. The words are in `text.ts`, the rules in `rules.ts`.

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
