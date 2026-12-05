import { DAY_SECONDS, SUNRISE } from "../content/ch1/day-1/clock.ts";
import { createClock, createDialogue, type Clock, type Dialogue, type Line } from "@ragtechdev/pixel-engine";
import { createState, type StoryState } from "./state.ts";
import type { Page, Pick } from "./types.ts";

/** What every step of a day shares: the state, the dialogue, the clock, and how to say lines and add a notebook page. */
export interface StoryContext {
    readonly s: StoryState;
    readonly dialogue: Dialogue<Pick>;
    readonly clock: Clock;
    /** Whether the touch controls are showing right now; it only changes how the map is named in the words. */
    readonly touch: () => boolean;
    /** Says the lines, and runs `then` when the last one is finished. */
    say(lines: Line<Pick>[], then?: () => void): void;
    /** Adds a page to the notebook, once. */
    note(page: Page): void;
    /** Run once a frame after the dialogue has updated: a line finishing is what moves the story on. */
    afterUpdate(): void;
}

export function createContext(touch: () => boolean): StoryContext {
    const s = createState();
    const dialogue = createDialogue<Pick>({ speed: 45 });
    const clock = createClock({ dayLength: DAY_SECONDS, hour: SUNRISE });
    // What happens when the line being said is finished, in order.
    let after: (() => void)[] = [];
    let wasActive = false;
    return {
        s,
        dialogue,
        clock,
        touch,
        say(lines, then) {
            after = then ? [then] : [];
            dialogue.start(lines);
        },
        note(page) {
            if (!s.pages.some((p) => p.id === page.id)) s.pages = [...s.pages, page];
        },
        afterUpdate() {
            if (wasActive && !dialogue.active) {
                const next = after;
                after = [];
                for (const run of next) run();
            }
            wasActive = dialogue.active;
        }
    };
}
