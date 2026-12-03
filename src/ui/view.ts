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
