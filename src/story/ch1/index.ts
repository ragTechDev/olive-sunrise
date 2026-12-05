// Chapter 1: Day 1 as a story. The steps in `day-1/` hold the rules; the words are in `src/content/ch1/day-1/`.
import { HINT_PARTS, hintClearing, hintMap } from "../../content/ch1/day-1/hints.ts";
import { createContext } from "../context.ts";
import type { Story } from "../types.ts";
import { dayStep } from "./day-1/day.ts";
import { errandStep } from "./day-1/errand.ts";
import { mapStep } from "./day-1/map.ts";
import { ruinStep } from "./day-1/ruin.ts";
import { tentStep } from "./day-1/tent.ts";

/** `touch` says whether the touch controls are showing right now; it only changes how the map is named in the words. */
export function createStory(touch: () => boolean = () => false): Story {
    const ctx = createContext(touch);
    const { s, dialogue, clock } = ctx;
    const tent = tentStep(ctx);
    const day = dayStep(ctx);
    const errand = errandStep(ctx);
    const map = mapStep(ctx);
    const ruin = ruinStep(ctx);

    const quest = () =>
        s.phase === "tent"
            ? tent.quest()
            : s.phase === "errand"
              ? errand.quest()
              : s.phase === "map"
                ? map.quest()
                : s.phase === "walk"
                  ? ""
                  : ruin.quest();

    const hint = () =>
        s.phase === "errand"
            ? errand.hint()
            : s.phase === "map"
              ? hintMap(touch())
              : s.phase === "clearing"
                ? hintClearing(touch())
                : s.phase === "parts"
                  ? HINT_PARTS
                  : "";

    return {
        chapter: 1,
        day: 1,
        dialogue,
        clock,
        get phase() {
            return s.phase;
        },
        get errand() {
            return s.errand;
        },
        get carryingKettle() {
            return s.phase === "errand" && s.errand === "kettle";
        },
        takeKettleHandoff() {
            const who = s.kettleHandoff;
            s.kettleHandoff = undefined;
            return who;
        },
        yousef: errand.yousef,
        get quest() {
            return quest();
        },
        get cleared() {
            return s.cleared;
        },
        get parts() {
            return s.parts;
        },
        get pages() {
            return s.pages;
        },
        get answer() {
            return s.answer;
        },
        get busy() {
            return dialogue.active;
        },
        get fatherIn() {
            return s.fatherIn;
        },
        get fatherEntering() {
            return s.fatherEntering;
        },
        fatherArrived: tent.fatherArrived,
        get newspaperWith() {
            return s.newspaperWith;
        },
        takePamphlet: tent.takePamphlet,
        get pamphletOpen() {
            return s.pamphletOpen;
        },
        closePamphlet: tent.closePamphlet,
        get hasMap() {
            return s.phase !== "tent" && s.phase !== "errand";
        },
        get mapOpen() {
            return s.mapOpen;
        },
        get mapHere() {
            return s.here;
        },
        get mapCursor() {
            return s.cursor;
        },
        moveMapCursor: map.moveMapCursor,
        pointMap: map.pointMap,
        chooseMap: map.chooseMap,
        get unlocked() {
            return s.unlocked;
        },
        unlock: map.unlock,
        get marked() {
            return s.marked;
        },
        huda: errand.huda,
        toggleMap: map.toggleMap,
        markHouse: map.markHouse,
        markCamp: map.markCamp,
        takeTrip: map.takeTrip,
        arrive: ruin.arrive,
        skipOpening: tent.skipOpening,
        get night() {
            return day.night();
        },
        tooDark: day.tooDark,
        sleep: day.sleep,
        get openingTime() {
            return tent.openingTime();
        },
        get hint() {
            return hint();
        },
        speak(speaker, text) {
            if (!dialogue.active) ctx.say([{ speaker, text }]);
        },
        kettle: ruin.kettle,
        rubble: ruin.rubble,
        update(dt) {
            tent.tick(dt);
            // The day runs from sunrise to sunset and then holds there until she sleeps: no timer ends it on her.
            if (!day.night()) clock.update(dt);
            day.tick();
            dialogue.update(dt);
            ctx.afterUpdate();
        }
    };
}
