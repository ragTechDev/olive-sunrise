// Day 1, the old house's yard: arriving, clearing rubble, the book, Salma and the keyboard. See docs/story/chapters/ch1/day-1-opening.md.
import {
    ARRIVE,
    BOOK,
    KETTLE,
    NOT_YET,
    NOTE_A1,
    NOTE_BOOK,
    QUEST_PARTS,
    SALMA,
    SALMA_REPLY,
    questClearing
} from "../../../../content/ch1/day-1/ruin.ts";
import type { StoryContext } from "../../context.ts";
import type { Outcome } from "../../types.ts";

export const RUBBLE_GOAL = 6;
/** The piece of rubble the book is under. */
export const BOOK_AT = 4;
export const PARTS_GOAL = 5;

export function ruinStep({ s, dialogue, say, note }: StoryContext) {
    return {
        quest: () => (s.phase === "clearing" ? questClearing(s.cleared, RUBBLE_GOAL) : QUEST_PARTS),
        /** The hero walked into the old house's yard. */
        arrive() {
            if (dialogue.active || s.phase !== "walk") return;
            say(ARRIVE, () => {
                s.phase = "clearing";
            });
        },
        /** The kettle in the ruin was spoken to. */
        kettle() {
            if (!dialogue.active) say(KETTLE);
        },
        /** A piece of rubble in front of Nour was cleared. */
        rubble(): Outcome {
            if (dialogue.active) return "nothing";
            if (s.phase !== "clearing" && s.phase !== "parts") {
                say(NOT_YET);
                return "locked";
            }
            s.cleared += 1;
            if (s.cleared === 1) note(NOTE_A1);
            if (s.cleared === BOOK_AT && s.phase === "clearing") {
                // The book, then Salma over the wall, then the keyboard: one quiet run of talk, not a crisis.
                say(BOOK, () => {
                    s.phase = "parts";
                    note(NOTE_BOOK);
                    say(SALMA, () => {
                        s.answer = dialogue.picks[dialogue.picks.length - 1];
                        const reply = SALMA_REPLY[s.answer ?? "warm"];
                        say(reply, () => {
                            s.parts = [...s.parts, "keyboard"];
                        });
                    });
                });
            }
            return "cleared";
        }
    };
}
