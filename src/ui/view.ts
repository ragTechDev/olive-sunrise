import { SUNRISE, SUNSET } from "../content/ch1/day-1/clock.ts";
import { PARTS_GOAL, type Story } from "../story/index.ts";

/** Seconds a new notebook page stays on screen. */
export const PAGE_SECONDS = 7;

/** What the dialogue box shows, worked out from the story with no DOM, so it can be tested and any other renderer could draw it. */
export interface DialogueView {
    readonly active: boolean;
    readonly speaker: string;
    readonly text: string;
    /** Only once the line has finished typing. */
    readonly choices: readonly { readonly label: string; readonly on: boolean }[];
}

export function dialogueView(story: Story): DialogueView {
    const { dialogue } = story;
    if (!dialogue.active) return { active: false, speaker: "", text: "", choices: [] };
    const list = dialogue.line?.choices ?? [];
    return {
        active: true,
        speaker: dialogue.line?.speaker ?? "",
        text: dialogue.shown,
        choices: dialogue.complete ? list.map((choice, i) => ({ label: choice.label, on: i === dialogue.choice })) : []
    };
}

/** The parts tracker: a slot for each part the computer needs, filled in as they are found. */
export interface PartsView {
    readonly visible: boolean;
    readonly slots: readonly { readonly text: string; readonly have: boolean }[];
    /** For a screen reader. */
    readonly summary: string;
}

export function partsView(story: Story): PartsView {
    return {
        visible: story.phase === "parts",
        slots: Array.from({ length: PARTS_GOAL }, (_, i) => ({ text: story.parts[i] ?? "", have: story.parts[i] !== undefined })),
        summary: `${story.parts.length} of ${PARTS_GOAL}`
    };
}

/**
 * When the notebook shows a page: for a few seconds after one is added, then not until the next. `visible(pages, now)` takes the number
 * of pages and the time in milliseconds.
 */
export function createNoteTimer(seconds = PAGE_SECONDS) {
    let seen = 0;
    let until = 0;
    return {
        visible(pages: number, now: number): boolean {
            if (pages > seen) {
                seen = pages;
                until = now + seconds * 1000;
            }
            return pages > 0 && now <= until;
        }
    };
}

/** The line a notebook page is shown as. */
export const noteText = (text: string): string => `Notebook. ${text}`;

/** How many dialogue boxes carry the line that says which key to press. */
export const HINT_BOXES = 3;

/**
 * The line at the foot of the first few dialogue boxes that says what to press, for a player who has never seen the game. It counts each
 * new line shown, and gives nothing once `boxes` have gone by. `touch` says whether the touch buttons are showing.
 */
export function createDialogueHint(boxes = HINT_BOXES) {
    let seen = 0;
    let last: unknown;
    return {
        text(story: Story, touch: boolean): string {
            const { dialogue } = story;
            if (!dialogue.active) {
                last = undefined;
                return "";
            }
            if (dialogue.line !== last) {
                last = dialogue.line;
                seen += 1;
            }
            if (seen > boxes) return "";
            const choosing = (dialogue.line?.choices?.length ?? 0) > 0;
            if (touch) return choosing ? "Up or down on the pad to choose, then press A" : "Press A";
            return choosing ? "Up or down to choose, then press Space" : "Press Space";
        }
    };
}

/** Seconds the quest line shows the mission before it shows how to do it, and the other way round. */
export const QUEST_SECONDS = 5;

/**
 * What the quest line shows at `now` (milliseconds): the mission, then after a few seconds how to do it, and back again, for as long as
 * the quest stands. A new quest starts again with the mission. `flash` changes each time the line swaps, so the box can flash.
 */
export function createQuestCycle(seconds = QUEST_SECONDS) {
    let quest = "";
    let since = 0;
    return {
        pick(story: Story, now: number): { text: string; flash: number } {
            if (story.quest !== quest) {
                quest = story.quest;
                since = now;
            }
            if (story.hint === "") return { text: story.quest, flash: 0 };
            const turn = Math.floor((now - since) / (seconds * 1000));
            return { text: turn % 2 === 0 ? story.quest : story.hint, flash: turn };
        }
    };
}

/** The sun arc: where the sun is along its way, from 0 at sunrise to 1 at sunset, and the part of the day in words. */
export interface SunView {
    readonly visible: boolean;
    readonly along: number;
    readonly label: "Morning" | "Midday" | "Afternoon" | "Evening";
}

export function sunView(story: Story): SunView {
    const hour = story.clock.hour;
    const along = Math.max(0, Math.min(1, (hour - SUNRISE) / (SUNSET - SUNRISE)));
    const label = hour < 11 ? "Morning" : hour < 14 ? "Midday" : hour < 18 ? "Afternoon" : "Evening";
    // Like the parts tracker, it waits until Nour has set out, so the first scene has nothing over it.
    return { visible: story.phase !== "tent" && story.openingTime === undefined, along, label };
}
