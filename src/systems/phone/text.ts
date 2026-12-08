// Words and numbers only: Nour's phone and the solar station (docs/systems/phone.md), and the money in her pocket (docs/systems/money.md).
import type { Talk } from "../../content/types.ts";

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
