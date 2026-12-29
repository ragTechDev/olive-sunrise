import { filled } from "./tokens.ts";
import { DAY_SECONDS, SUNRISE } from "../systems/day-clock/tuning.ts";
import { createClock, createDialogue, type Clock, type Dialogue, type Line } from "@ragtechdev/pixel-engine";
import { createState, type StoryState } from "./state.ts";
import type { Page, Pick } from "./types.ts";
import type { NourEmote, Notice, Talk } from "../content/types.ts";

/** Seconds a mark of Nour's stays over her head before the talk moves on by itself (A moves it on sooner). */
export const EMOTE_SECONDS = 1.2;

/** What every step of a day shares: the state, the dialogue, the clock, and how to say lines and add a notebook page. */
export interface StoryContext {
    readonly s: StoryState;
    readonly dialogue: Dialogue<Pick>;
    readonly clock: Clock;
    /** Whether the touch controls are showing right now; it only changes how the map is named in the words. */
    readonly touch: () => boolean;
    /** Says the lines, and runs `then` when the last one is finished. */
    say(lines: readonly Talk[], then?: () => void): void;
    /** Shows a card in the middle of the screen; the game waits, and `then` runs when it is closed. One at a time: a second waits. */
    notify(notice: Notice, then?: () => void): void;
    /** Closes the card. */
    closeNotice(): void;
    /** The mark Nour is showing now, while her beat of a conversation lasts. */
    emote(): NourEmote | undefined;
    /** Adds a page to the notebook, once. */
    note(page: Page): void;
    /** Run once a frame after the dialogue has updated: a line finishing is what moves the story on. */
    afterUpdate(dt: number): void;
}

export function createContext(touch: () => boolean): StoryContext {
    const s = createState();
    const dialogue = createDialogue<Pick>({ speed: 45 });
    const clock = createClock({ dayLength: DAY_SECONDS, hour: SUNRISE });
    // What happens when the line being said is finished, in order.
    let after: (() => void)[] = [];
    let wasActive = false;
    let shown = 0;
    let beat: unknown;
    const queue: { notice: Notice; then?: () => void }[] = [];
    let noticeThen: (() => void) | undefined;
    const show = () => {
        const next = queue.shift();
        s.notice = next?.notice;
        noticeThen = next?.then;
    };
    return {
        s,
        dialogue,
        clock,
        touch,
        say(lines, then) {
            after = then ? [then] : [];
            dialogue.start((lines as Line<Pick>[]).map((line) => filled(line)));
        },
        notify(notice, then) {
            queue.push({ notice, then });
            if (!s.notice) show();
        },
        closeNotice() {
            if (!s.notice) return;
            const run = noticeThen;
            show();
            run?.();
        },
        emote() {
            return dialogue.active ? (dialogue.line as Talk | undefined)?.emote : undefined;
        },
        note(page) {
            if (!s.pages.some((p) => p.id === page.id)) s.pages = [...s.pages, page];
        },
        afterUpdate(dt) {
            // Her mark stays a moment, then the talk goes on without her pressing anything.
            const line = dialogue.active ? dialogue.line : undefined;
            if (line !== beat) {
                beat = line;
                shown = 0;
            }
            if (line && (line as Talk).emote) {
                shown += dt;
                if (shown >= EMOTE_SECONDS) dialogue.advance();
            }
            if (wasActive && !dialogue.active) {
                const next = after;
                after = [];
                for (const run of next) run();
            }
            wasActive = dialogue.active;
        }
    };
}
