// Day 1, in the camp: asking around, Huda's kettle, Yousef, and the map. See docs/story/chapters/ch1/README.md, "Day 1 flow".
import {
    HUDA_AFTER,
    HUDA_ASK,
    HUDA_MAP,
    HUDA_WAIT,
    QUEST_ASK,
    QUEST_KETTLE,
    QUEST_RETURN,
    YOUSEF_KETTLE
} from "../../../content/ch1/day-1/errand.ts";
import { hintAsk, hintKettle, hintReturn } from "../../../content/ch1/day-1/hints.ts";
import { mapGot } from "../../../content/ch1/day-1/map.ts";
import type { StoryContext } from "../../context.ts";

export function errandStep(ctx: StoryContext) {
    const { s, dialogue, say, touch } = ctx;
    return {
        hint: () => (s.errand === "ask" ? hintAsk(touch()) : s.errand === "kettle" ? hintKettle(touch()) : hintReturn(touch())),
        quest: () => (s.errand === "ask" ? QUEST_ASK : s.errand === "kettle" ? QUEST_KETTLE : QUEST_RETURN),
        /** Talking to Huda, the neighbour who has the committee's map, in the blue tent's doorway. */
        huda() {
            if (dialogue.active) return;
            if (s.phase !== "errand") {
                say(HUDA_AFTER);
                return;
            }
            if (s.errand === "ask") {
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
            say(HUDA_MAP, () => {
                s.phase = "map";
                say(mapGot(ctx.touch()));
            });
        },
        /** Nour speaks to Yousef: true if it was the kettle he was given (the game then draws the hand-over). */
        yousef() {
            if (dialogue.active || s.phase !== "errand" || s.errand !== "kettle") return false;
            s.kettleHandoff = "yousef";
            say(YOUSEF_KETTLE, () => {
                s.errand = "return";
            });
            return true;
        }
    };
}
