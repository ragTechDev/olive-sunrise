// The opening, in the camp: asking around, then two favours for the camp (Huda's kettle for Yousef, Sami's battery for Mazen's solar station),
// which earn the trust that gets Nour the map. See docs/story/chapters/ch1/quests/Q-map.md.
import {
    HUDA_AFTER,
    HUDA_ASK,
    HUDA_MORE,
    HUDA_WAIT,
    QUEST_ASK,
    QUEST_BATTERY,
    QUEST_KETTLE,
    QUEST_RETURN,
    QUEST_SAMI,
    YOUSEF_KETTLE
} from "./text.ts";
import { MAZEN_PHONE, MAZEN_STATION, SAMI_BATTERY, SAMI_WAIT } from "./favours.text.ts";
import { hintAsk, hintBattery, hintKettle, hintReturn, hintSami } from "../hints.text.ts";
import {
    AMAL_AFTER,
    AMAL_BACK,
    AMAL_TUCKED,
    HUDA_PENCIL,
    AMAL_PENCIL,
    AMAL_REPLY,
    HUDA_DONE,
    HUDA_GATHER,
    hudaHint,
    hudaEquip,
    HUDA_COPY,
    HUDA_READY,
    QUEST_COPY,
    QUEST_COPYING,
    QUEST_PENCIL,
    hintCardboard,
    hintPencil,
    questCardboard
} from "../copy/text.ts";
import { CARDBOARD_GOAL, COPY_HOURS, COPY_SECONDS } from "../copy/tuning.ts";
import { DARK } from "../../../../systems/day-clock/tuning.ts";
import { MAP_GOT } from "../map/text.ts";
import { count, pickUp, take } from "../../../../systems/items/rules.ts";
import type { StoryContext } from "../../../../story/context.ts";

/** Trust a favour earns: a plain one, and one that helps the whole camp (the station). */
const FAVOUR = 3;

export function errandStep(ctx: StoryContext, gain: (who: string, points: number) => void, receivePhone: () => void) {
    const { s, dialogue, say, touch, clock } = ctx;
    /** A favour done fills the heart: up to one whole heart, with what a chat gave already counted, so nothing is added twice. */
    const fill = (who: string) => gain(who, Math.max(0, FAVOUR - (s.hearts[who] ?? 0)));
    /** Talking with a neighbour over a favour is also the first chat of the day with them: a little trust, not a heart (a favour done for them is). */
    const firstChat = (who: string) => {
        if (s.chatDay[who] === clock.day) return;
        s.chatDay = { ...s.chatDay, [who]: clock.day };
        gain(who, 1);
    };
    /** How to do whatever is next while she gathers what the copy needs. */
    const gathering = (touchScreen: boolean) =>
        s.copy
            ? ""
            : count(s, "cardboard") < CARDBOARD_GOAL
              ? hintCardboard(touchScreen)
              : count(s, "pencil") < 1
                ? hintPencil(touchScreen)
                : hintReturn(touchScreen);
    return {
        hint: () =>
            s.errand === "ask"
                ? hintAsk(touch())
                : s.errand === "kettle"
                  ? hintKettle(touch())
                  : s.errand === "sami"
                    ? hintSami(touch())
                    : s.errand === "battery"
                      ? hintBattery(touch())
                      : s.errand === "return"
                        ? hintReturn(touch())
                        : gathering(touch()),
        quest: () =>
            s.errand === "ask"
                ? QUEST_ASK
                : s.errand === "kettle"
                  ? QUEST_KETTLE
                  : s.errand === "sami"
                    ? QUEST_SAMI
                    : s.errand === "battery"
                      ? QUEST_BATTERY
                      : s.errand === "return"
                        ? QUEST_RETURN
                        : s.copy
                          ? QUEST_COPYING
                          : count(s, "cardboard") < CARDBOARD_GOAL
                            ? questCardboard(count(s, "cardboard"), CARDBOARD_GOAL)
                            : count(s, "pencil") < 1
                              ? QUEST_PENCIL
                              : QUEST_COPY,
        /** Talking to Huda, the neighbour who has the committee's map, in the blue tent's doorway. */
        huda() {
            if (dialogue.active) return;
            if (s.phase !== "errand") {
                say(HUDA_AFTER);
                return;
            }
            if (s.errand === "ask") {
                firstChat("huda");
                // The favour first: the kettle passes from her hands to Nour's as the talk ends.
                say(HUDA_ASK, () => {
                    s.errand = "kettle";
                    s.kettleHandoff = "huda";
                });
                return;
            }
            if (s.errand === "kettle") {
                say(HUDA_WAIT);
                return;
            }
            if (s.errand === "return") {
                // She will show the map but cannot give hers away: Nour must find what a second copy needs.
                say(HUDA_COPY, () => {
                    s.errand = "gather";
                });
                return;
            }
            if (s.errand === "gather") {
                if (s.copy) return;
                // Whatever is in her hands is what she gives: no choosing. Huda says if it is not what she needs.
                if (count(s, "cardboard") + count(s, "pencil") === 0) return void say(HUDA_GATHER);
                // They are in her pockets, not in her hands: Huda tells her how to take them out.
                if (s.held.length === 0) return void say(hudaEquip(touch()));
                const ids = [...s.held];
                const cardboard = ids.filter((id) => id === "cardboard").length;
                const pencil = ids.includes("pencil");
                if (cardboard !== CARDBOARD_GOAL || !pencil) {
                    const tucked = count(s, "cardboard") > cardboard || (count(s, "pencil") > 0 && !pencil);
                    return void say(
                        hudaHint(
                            CARDBOARD_GOAL,
                            cardboard,
                            pencil,
                            ids.filter((id) => id !== "cardboard" && id !== "pencil").length,
                            tucked,
                            touch()
                        )
                    );
                }
                // Her hands show what she holds out, and it flies across to Huda.
                s.offering = ids.filter((id) => id === "cardboard" || id === "pencil");
                s.giveHandoff = "huda";
                return;
            }
            say(HUDA_MORE);
        },
        /** Nour picks up a piece of cardboard lying in Tent City. */
        pickCardboard(i: number) {
            if (dialogue.active || s.phase !== "errand" || s.errand !== "gather" || s.cardboardTaken.includes(i)) return;
            // The piece leaves the ground at once and flies to her hands; it joins the bag when it lands.
            s.cardboardTaken = [...s.cardboardTaken, i];
            s.cardboardHandoff = i;
        },
        /** The cardboard or the pencil has landed in her hands: it is in the bag, and a + shows over her head. */
        itemArrived(item: "cardboard" | "pencil") {
            // It lands in her hands, to be kept or held on to: she has not put it in the bag yet.
            pickUp(s, item);
        },
        /** What she held out has reached Huda: she takes what she needs, and they sit down to copy. */
        giveArrived() {
            take(s, "cardboard", CARDBOARD_GOAL);
            take(s, "pencil");
            s.offering = [];
            say(HUDA_READY, () => {
                s.copy = { stage: "walk", left: COPY_SECONDS };
            });
        },
        /** Nour speaks to Amal at the classroom tent: true if it was about the pencil. */
        amal(): boolean {
            if (dialogue.active || s.copy) return false;
            // The pencil comes back: whatever is in her hands is what she gives.
            if (s.pencilOwed && s.phase !== "errand" && count(s, "pencil") > 0) {
                if (!s.held.includes("pencil")) {
                    say(AMAL_TUCKED);
                    return true;
                }
                take(s, "pencil");
                s.pencilOwed = false;
                firstChat("amal");
                say(AMAL_BACK, () => fill("amal")); // a full heart for the pencil kept safe
                return true;
            }
            if (s.phase !== "errand" || s.errand !== "gather") return false;
            firstChat("amal");
            if (count(s, "pencil") > 0) {
                say(AMAL_AFTER);
                return true;
            }
            say(AMAL_PENCIL, () => {
                // She passes it across: it flies from her hand to Nour's.
                s.pencilHandoff = "amal";
                s.pencilOwed = true;
                say(AMAL_REPLY[dialogue.picks[dialogue.picks.length - 1] === "teach" ? "teach" : "warm"]);
            });
            return true;
        },
        /** The two are seated at the table: the work begins. */
        beginCopy() {
            if (s.copy?.stage === "walk") s.copy = { stage: "work", left: COPY_SECONDS };
        },
        /** The copying takes time: the clock runs on while they work, and the map is Nour's when they are done. */
        tickCopy(dt: number) {
            if (s.copy?.stage !== "work") return;
            const used = Math.min(dt, s.copy.left);
            clock.set(clock.day, Math.min(DARK, clock.hour + (COPY_HOURS * used) / COPY_SECONDS));
            s.copy = { stage: "work", left: s.copy.left - used };
            if (s.copy.left > 0) return;
            s.copy = undefined;
            say(HUDA_DONE, () => {
                fill("huda"); // a chat was a third; the map together fills the heart
                s.phase = "map";
                // She gives the pencil back, to be returned to Amal.
                s.pencilHandoff = "huda";
                say([...HUDA_PENCIL, ...MAP_GOT]);
            });
        },
        /** Nour speaks to Yousef: true if it was the kettle he was given (the game then draws the hand-over). */
        yousef() {
            if (dialogue.active || s.phase !== "errand" || s.errand !== "kettle") return false;
            s.kettleHandoff = "yousef";
            firstChat("yousef");
            say(YOUSEF_KETTLE, () => {
                fill("yousef");
                s.errand = "sami";
            });
            return true;
        },
        /** Nour speaks to Sami: true if it was the favour. The battery is handed over once he has finished. */
        sami() {
            if (dialogue.active || s.phase !== "errand") return false;
            if (s.errand === "battery" || s.errand === "sami") firstChat("sami");
            if (s.errand === "battery") {
                say(SAMI_WAIT);
                return true;
            }
            if (s.errand !== "sami") return false;
            say(SAMI_BATTERY, () => {
                s.errand = "battery";
                s.batteryHandoff = "sami";
            });
            return true;
        },
        /** Nour speaks to Mazen: true if it was the battery he was given (the game then draws the hand-over). */
        mazen() {
            if (dialogue.active || s.phase !== "errand" || s.errand !== "battery") return false;
            // He holds the phone out: the game draws it flying to Nour, and `phoneArrived` follows when it lands.
            firstChat("mazen");
            say(MAZEN_STATION, () => {
                s.phoneHandoff = "mazen";
            });
            return true;
        },
        /** The phone has landed in Nour's hands: it is hers, she holds it a moment, and the favour is done. */
        phoneArrived() {
            receivePhone();
            s.phoneReceiving = true;
            say(MAZEN_PHONE, () => {
                fill("sami"); // she carried his battery to the station: his heart is full
                s.heartsShown = true;
                s.phoneReceiving = false;
                s.errand = "return";
            });
        }
    };
}
