// Day 1, the map: opening it, choosing the house or the camp, and being taken there. See docs/story/chapters/ch1/README.md, "Day 1 flow".
import { questMap } from "../../../content/ch1/day-1/map.ts";
import type { Unlock } from "../../../places/index.ts";
import type { StoryContext } from "../../context.ts";

export function mapStep({ s, dialogue, touch }: StoryContext) {
    return {
        quest: () => questMap(touch()),
        /** The map opens or closes (only once Nour has it). */
        toggleMap() {
            if (dialogue.active || (s.phase !== "map" && s.phase !== "walk" && s.phase !== "clearing" && s.phase !== "parts")) return;
            s.mapOpen = !s.mapOpen;
        },
        /** A route key is earned: the ways it opens are marked safe on the map. */
        unlock(key: Unlock) {
            if (!s.unlocked.includes(key)) s.unlocked = [...s.unlocked, key];
        },
        /** The player chose the house on the map. */
        markHouse() {
            if (!s.mapOpen) return;
            s.mapOpen = false;
            s.marked = true;
            s.trip = "house";
            if (s.phase === "map") s.phase = "walk";
        },
        /** The player chose the camp on the map. */
        markCamp() {
            if (!s.mapOpen) return;
            s.mapOpen = false;
            s.trip = "camp";
        },
        /** Where the map is taking Nour, until the game has taken her: the camp or the house. */
        takeTrip() {
            const to = s.trip;
            s.trip = undefined;
            return to;
        }
    };
}
