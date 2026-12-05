// Day 1, in the family tent: the quiet opening, the father coming in with the pamphlet, and Nour taking it. See
// docs/story/chapters/ch1/day-1-opening.md.
import { QUEST_NEWSPAPER, TENT_AFTER, TENT_BEFORE, TENT_PAMPHLET, TENT_TAKE } from "../../../content/ch1/day-1/tent.ts";
import type { StoryContext } from "../../context.ts";

/**
 * The opening shot, in seconds: a slow pan across the whole camp that comes to rest at Nour's tent, a zoom in to it, then a quiet moment in the tent before the first line
 * is said, so the player can take it in. Space (A) skips it.
 */
export const OPENING_PAN = 14;
export const OPENING_ZOOM = 1.8;
export const OPENING_HOLD = 5;
export const OPENING_PAUSE = OPENING_PAN + OPENING_ZOOM + OPENING_HOLD;

export function tentStep({ s, dialogue, say }: StoryContext) {
    let openingIn: number | undefined = OPENING_PAUSE;
    return {
        quest: () => (s.newspaperWith === "mother" ? QUEST_NEWSPAPER : ""),
        /** Seconds into the opening shot, or undefined once the first words have begun. */
        openingTime: () => (openingIn === undefined ? undefined : OPENING_PAUSE - openingIn),
        /** Ends the quiet pause at the start of the day at once, so the first words come now. Does nothing once they have begun. */
        skipOpening() {
            if (openingIn !== undefined) openingIn = 0;
        },
        /** Run every frame: after the pause, the family speaks and the father comes in. */
        tick(dt: number) {
            if (openingIn !== undefined && !dialogue.active) {
                openingIn -= dt;
                if (openingIn <= 0) {
                    openingIn = undefined;
                    say(TENT_BEFORE, () => {
                        s.fatherEntering = true;
                        s.fatherIn = true;
                    });
                }
            }
        },
        /** The father has reached the group: the pamphlet changes hands. */
        fatherArrived() {
            if (!s.fatherEntering) return;
            s.fatherEntering = false;
            say(TENT_PAMPHLET, () => {
                s.newspaperWith = "mother";
            });
        },
        /** Nour takes the newspaper from her mother (A, facing her). False when there is nothing to take. */
        takePamphlet() {
            if (s.newspaperWith !== "mother" || dialogue.active) return false;
            s.newspaperWith = "nour";
            say(TENT_TAKE, () => {
                s.pamphletOpen = true;
            });
            return true;
        },
        /** The pamphlet is put down (A, B or a tap) and the talk goes on. */
        closePamphlet() {
            if (!s.pamphletOpen) return;
            s.pamphletOpen = false;
            say(TENT_AFTER, () => {
                s.phase = "errand";
            });
        }
    };
}
