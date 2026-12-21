// The opening, the map: opening it, choosing the house or the camp, and being taken there. See docs/story/chapters/ch1/README.md, "Opening flow".
import * as textEn from "./text.ts";
import { byInput } from "../../../../story/tokens.ts";
import { nextPlace, reachable, type Travel, type Unlock } from "../../../../places/index.ts";
import type { StoryContext } from "../../../../story/context.ts";
import { words } from "../../../../i18n/index.ts";

const text = words(textEn);

export function mapStep({ s, dialogue, touch }: StoryContext) {
    /** The player chose the house on the map. */
    const markHouse = () => {
        if (!s.mapOpen) return;
        s.mapOpen = false;
        s.marked = true;
        s.here = "house";
        s.cursor = "house";
        s.trip = "house";
        if (s.phase === "map") s.phase = "walk";
    };
    /** The player chose the camp on the map. */
    const markCamp = () => {
        if (!s.mapOpen) return;
        s.mapOpen = false;
        s.here = "camp";
        s.cursor = "camp";
        s.trip = "camp";
    };
    return {
        quest: () => byInput(text.QUEST_MAP, touch()),
        /** The map opens or closes (only once Nour has it). */
        toggleMap() {
            if (dialogue.active || (s.phase !== "map" && s.phase !== "walk" && s.phase !== "clearing" && s.phase !== "parts")) return;
            s.mapOpen = !s.mapOpen;
            // It opens with her head over where she is.
            if (s.mapOpen) s.cursor = s.here;
        },
        moveMapCursor(way: "up" | "down" | "left" | "right") {
            if (s.mapOpen) s.cursor = nextPlace(s.cursor, way, reachable(s.unlocked));
        },
        pointMap(place: Travel) {
            if (s.mapOpen && reachable(s.unlocked).has(place)) s.cursor = place;
        },
        chooseMap(place: Travel = s.cursor) {
            if (!s.mapOpen) return;
            if (place === s.here) s.mapOpen = false;
            else if (place === "house") markHouse();
            else markCamp();
        },
        /** A route key is earned: the ways it opens are marked safe on the map. */
        unlock(key: Unlock) {
            if (!s.unlocked.includes(key)) s.unlocked = [...s.unlocked, key];
        },
        takeMapStow() {
            const asked = s.mapStowAsked;
            s.mapStowAsked = false;
            return asked;
        },
        /** The map has landed at the icon, which now shows. */
        mapStowed() {
            s.mapStowed = true;
        },
        markHouse,
        markCamp,
        /** Where the map is taking Nour, until the game has taken her: the camp or the house. */
        takeTrip() {
            const to = s.trip;
            s.trip = undefined;
            return to;
        }
    };
}
