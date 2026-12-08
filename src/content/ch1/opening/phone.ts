// Words and numbers only: Nour's phone and the solar station (docs/systems/phone.md), and the money in her pocket (docs/systems/money.md).
import type { Talk } from "../../types.ts";

/** Percent of charge lost in an hour of the day away from the station, and gained in an hour on it (so about three hours to fill). */
export const PHONE_DRAIN_PER_HOUR = 5;
export const PHONE_CHARGE_PER_HOUR = 100 / 3;
/** What a night without the station costs: a little, since the phone is mostly asleep. On the station it is full by morning. */
export const PHONE_NIGHT_DRAIN = 8;
/** She says so once when it gets this low. */
export const PHONE_LOW = 20;
/** Notes of paper cash from the family tin: her first purse. */
export const START_CASH = 3;

export const PHONE_LOW_LINE: Talk[] = [{ speaker: "nour", text: "", emote: "exclamation" }];
export const PHONE_FLAT_LINE: Talk[] = [{ speaker: "nour", text: "", emote: "sleepy" }];

/** At the solar station. */
export const STATION_LEAVE: Talk[] = [
    { speaker: "nour", text: "", emote: "love" },
    { speaker: "mazen", text: "Leave it with me. It will be waiting for you." }
];
export const STATION_TAKE: Talk[] = [{ speaker: "nour", text: "", emote: "love" }];
export const STATION_NONE: Talk[] = [{ speaker: "nour", text: "", emote: "idea" }];

/** Why a way of paying cannot be used right now, in her own words. */
export const WHY_NOT: Readonly<Record<string, string>> = {
    nophone: "No phone to pay with.",
    atstation: "The phone is on Mazen's shelf, charging.",
    flat: "The phone is flat.",
    nonotes: "No notes left.",
    nocoins: "Not enough coins."
};
