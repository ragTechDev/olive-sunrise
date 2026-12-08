// Trade with neighbours (docs/systems/items-trade.md): a neighbour makes a fixed offer as a choice, and a no costs nothing. Maryam swaps scrap
// for a flatbread (to eat now or take home); Mazen buys copper for digital coins, and only the phone in her hand can take them.
import { BREAD_OLIVES, MARYAM_PRICE, MAZEN_PAYS } from "./tuning.ts";
import {
    MARYAM_BREAD,
    MARYAM_EAT,
    MARYAM_KEEP,
    MARYAM_NOT_NOW,
    MARYAM_OFFER,
    MAZEN_NOT_NOW,
    MAZEN_NO_PHONE,
    MAZEN_OFFER,
    MAZEN_PAID
} from "./text.ts";
import { NEVER_FULL } from "../aid/tuning.ts";
import type { StoryContext } from "../../story/context.ts";
import { add, count, pickUp, scrap, take } from "../items/rules.ts";
import type { Way } from "../../story/types.ts";

export function tradeStep(
    { s, dialogue, say }: StoryContext,
    eat: (to: number, done?: () => void) => void,
    gain: (who: string, points: number) => void,
    earn: (way: Way, amount: number) => boolean,
    cannotPay: (way: Way, price: number) => string | undefined
) {
    const picked = () => dialogue.picks[dialogue.picks.length - 1];
    /** Takes `n` scrap from the bag, copper first since it is the one that is wanted. */
    const takeScrap = (n: number) => {
        for (let i = 0; i < n; i += 1) if (!take(s, "copper-scrap")) take(s, "tin-scrap");
    };
    return {
        /** Nour speaks to a neighbour who trades. True if a trade began (so their usual words wait). */
        trade(who: string): boolean {
            if (dialogue.active) return false;
            if (who === "maryam" && scrap(s) >= MARYAM_PRICE) {
                say(MARYAM_OFFER, () => {
                    if (picked() !== "swap") return void say(MARYAM_NOT_NOW);
                    takeScrap(MARYAM_PRICE);
                    gain("maryam", 1);
                    say(MARYAM_BREAD, () => {
                        if (picked() === "eat")
                            eat(Math.max(s.stamina, Math.min(NEVER_FULL, s.stamina + BREAD_OLIVES)), () => say(MARYAM_EAT));
                        else {
                            pickUp(s, "bread") || add(s, "bread");
                            say(MARYAM_KEEP);
                        }
                    });
                });
                return true;
            }
            if (who === "mazen" && count(s, "copper-scrap") > 0) {
                // The coins can only land on a phone in her hand with some charge.
                if (cannotPay("digital", 0)) {
                    say(MAZEN_NO_PHONE);
                    return true;
                }
                say(MAZEN_OFFER, () => {
                    if (picked() !== "sell") return void say(MAZEN_NOT_NOW);
                    if (!take(s, "copper-scrap") || !earn("digital", MAZEN_PAYS)) return;
                    gain("mazen", 1);
                    say(MAZEN_PAID);
                });
                return true;
            }
            return false;
        }
    };
}
