// Nour's phone and her money (docs/systems/phone.md, docs/systems/money.md). The phone drains in her hand and charges on Mazen's solar
// station; the digital wallet works only while it is in her hand with some charge; paper cash always works. Nothing is ever lost.
import {
    PHONE_CHARGE_PER_HOUR,
    PHONE_DRAIN_PER_HOUR,
    PHONE_FLAT_LINE,
    PHONE_LOW,
    PHONE_LOW_LINE,
    PHONE_NIGHT_DRAIN,
    START_CASH,
    STATION_LEAVE,
    STATION_NONE,
    STATION_TAKE,
    WHY_NOT
} from "../content/ch1/opening/phone.ts";
import type { StoryContext } from "./context.ts";
import type { Way } from "./types.ts";

export function phoneStep(ctx: StoryContext) {
    const { s, clock, dialogue, say } = ctx;
    let lastDay = clock.day;
    let lastHour = clock.hour;
    const usable = () => s.phone.state === "held" && s.phone.charge > 0;
    const clamp = (v: number) => Math.max(0, Math.min(100, v));

    const cannotPay = (way: Way, price: number): string | undefined => {
        if (way === "cash") return s.cash >= price ? undefined : WHY_NOT.nonotes;
        if (s.phone.state === "none") return WHY_NOT.nophone;
        if (s.phone.state === "station") return WHY_NOT.atstation;
        if (s.phone.charge <= 0) return WHY_NOT.flat;
        return s.coins >= price ? undefined : WHY_NOT.nocoins;
    };

    return {
        /** Mazen gives the phone back, charged. */
        receive() {
            s.phone = { state: "held", charge: 100 };
        },
        /** Her mother gives her the notes from the family tin: the purse appears. */
        receiveCash() {
            s.cash += START_CASH;
            s.cashShown = true;
        },
        usable,
        cannotPay,
        pay(way: Way, price: number) {
            if (cannotPay(way, price)) return false;
            if (way === "cash") s.cash -= price;
            else s.coins -= price;
            return true;
        },
        earn(way: Way, amount: number) {
            if (way === "cash") {
                s.cash += amount;
                s.cashShown = true;
                return true;
            }
            if (!usable()) return false;
            s.coins += amount;
            return true;
        },
        /** Nour uses the station: she leaves her phone to charge, or takes it back. */
        station() {
            if (dialogue.active) return;
            if (s.phone.state === "none") return void say(STATION_NONE);
            if (s.phone.state === "held") {
                s.phone = { ...s.phone, state: "station" };
                return void say(STATION_LEAVE);
            }
            s.phone = { ...s.phone, state: "held" };
            say(STATION_TAKE);
        },
        /** Run every frame: the phone drains in her hand and charges on the station as the day goes by, and a night passes. */
        tick() {
            if (clock.day !== lastDay) {
                // She slept: on the station it is full by morning, in her hand it lost a little.
                lastDay = clock.day;
                if (s.phone.state === "station") s.phone.charge = 100;
                else if (s.phone.state === "held") s.phone.charge = clamp(s.phone.charge - PHONE_NIGHT_DRAIN);
                lastHour = clock.hour;
                return;
            }
            const hours = clock.hour - lastHour;
            lastHour = clock.hour;
            if (hours <= 0 || s.phone.state === "none") return;
            if (s.phone.state === "station") s.phone.charge = clamp(s.phone.charge + hours * PHONE_CHARGE_PER_HOUR);
            else s.phone.charge = clamp(s.phone.charge - hours * PHONE_DRAIN_PER_HOUR);
            // Charged again, the warnings are ready to be said once more.
            if (s.phone.charge > PHONE_LOW) s.lowSaid = false;
            if (s.phone.charge > 0) s.flatSaid = false;
            // She says so once when it gets low and once when it is flat, never over someone else's words.
            if (s.phone.state !== "held" || dialogue.active) return;
            if (s.phone.charge <= 0 && !s.flatSaid) {
                s.flatSaid = true;
                say(PHONE_FLAT_LINE);
            } else if (s.phone.charge <= PHONE_LOW && !s.lowSaid) {
                s.lowSaid = true;
                say(PHONE_LOW_LINE);
            }
        }
    };
}
