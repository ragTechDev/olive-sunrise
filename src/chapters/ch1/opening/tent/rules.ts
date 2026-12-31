// The opening, in the family tent: the quiet opening, the father coming in with the pamphlet, and Nour taking it. See
// docs/story/chapters/ch1/opening.md.
import * as textEn from "./text.ts";
import { FIRST_MEAL } from "../../../../systems/stamina/tuning.ts";
import type { StoryContext } from "../../../../story/context.ts";
import { words } from "../../../../i18n/index.ts";

const text = words(textEn);

/**
 * The opening shot, in seconds: a slow pan down the right side of the camp (the shore), a fade, a slow pan down the left side, a fade, a zoom in on Nour's tent, then a quiet moment in the tent before the first line
 * is said, so the player can take it in. Space (A) skips it.
 */
/** Each side of the camp gets one slow pan down, this long. */
export const OPENING_SIDE = 8;
export const OPENING_PAN = 2 * OPENING_SIDE;
export const OPENING_ZOOM = 3.2;
export const OPENING_HOLD = 5;
export const OPENING_PAUSE = OPENING_PAN + OPENING_ZOOM + OPENING_HOLD;

export function tentStep({ s, dialogue, say }: StoryContext, eat: (to: number, done?: () => void) => void, receiveCash: () => void) {
    let openingIn: number | undefined = OPENING_PAUSE;
    return {
        quest: () => (s.newspaperWith === "mother" ? text.QUEST_NEWSPAPER : ""),
        /** Seconds into the opening shot, or undefined once the first words have begun. */
        openingTime: () => (openingIn === undefined ? undefined : OPENING_PAUSE - openingIn),
        /** Ends the quiet pause at the start of the day at once, so the first words come now. Does nothing once they have begun. */
        skipOpening() {
            if (openingIn !== undefined) openingIn = 0;
        },
        /** A saved game picks up after the opening: it has been seen. */
        endOpening() {
            openingIn = undefined;
        },
        /** Run every frame: after the pause, the family speaks and the father comes in. */
        tick(dt: number) {
            if (openingIn !== undefined && !dialogue.active) {
                openingIn -= dt;
                if (openingIn <= 0) {
                    openingIn = undefined;
                    say(text.TENT_BEFORE, () => {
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
            say(text.TENT_PAMPHLET, () => {
                s.newspaperWith = "mother";
            });
        },
        /** Nour takes the newspaper from her mother (A, facing her). False when there is nothing to take. */
        takePamphlet() {
            if (s.newspaperWith !== "mother" || dialogue.active) return false;
            s.newspaperWith = "nour";
            say(text.TENT_TAKE, () => {
                s.pamphletOpen = true;
            });
            return true;
        },
        /** The pamphlet is put down (A, B or a tap) and the talk goes on. */
        closePamphlet() {
            if (!s.pamphletOpen) return;
            s.pamphletOpen = false;
            // Her mother passes her bread: the game draws it flying across, and `breadArrived` follows when it lands.
            say(text.TENT_AFTER, () => {
                s.breadHandoff = "mother";
            });
        },
        /** The bread has landed in Nour's hands: she eats it by herself, her stamina fills, and she sets out. */
        breadArrived() {
            eat(FIRST_MEAL, () => {
                say(text.TENT_FED, () => {
                    // The notes from the family tin: the purse appears.
                    receiveCash();
                    s.phase = "errand";
                });
            });
        }
    };
}
