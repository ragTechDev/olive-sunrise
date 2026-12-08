// Numbers only: the tuning for this part of the game. The words are in `text.ts`, the rules in `rules.ts`.

/** The give-out opens in the afternoon and stays open until the light turns. Nobody is turned away, and nothing is lost if she misses it. */
export const AID_OPEN = 13;
/** The give-out closes at dusk (the same hour as `DUSK` in `clock.ts`; content cannot import it). */
export const AID_CLOSE = 17.5;
/** Olives a bowl of hot food gives, and the most any meal fills her to: there is never quite enough, so nobody here is ever full (8 of 10). */
export const BOWL_OLIVES = 3;
export const NEVER_FULL = 8;
