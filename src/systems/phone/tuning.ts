// Numbers only: the tuning for this part of the game. The words are in `text.ts`, the rules in `rules.ts`.

/** Percent of charge lost in an hour of the day away from the station, and gained in an hour on it (so about three hours to fill). */
export const PHONE_DRAIN_PER_HOUR = 5;
export const PHONE_CHARGE_PER_HOUR = 100 / 3;
/** What a night without the station costs: a little, since the phone is mostly asleep. On the station it is full by morning. */
export const PHONE_NIGHT_DRAIN = 8;
/** She says so once when it gets this low. */
export const PHONE_LOW = 20;
/** Notes of paper cash from the family tin: her first purse. */
export const START_CASH = 3;
