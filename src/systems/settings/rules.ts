// The settings sheet: Esc (or the cog) opens it and the game waits; it offers a new game, and asks first. Nothing here is saved with the game.
import * as textEn from "./text.ts";
import { words } from "../../i18n/index.ts";

const text = words(textEn);

export interface SettingsView {
    readonly open: boolean;
    /** Whether it is asking if she is sure. */
    readonly confirming: boolean;
    readonly cursor: number;
    readonly options: readonly string[];
}

export function settingsStep() {
    let open = false;
    let confirming = false;
    let cursor = 0;
    let wanted = false;
    const options = () => (confirming ? [text.SETTINGS_NO, text.SETTINGS_YES] : [text.SETTINGS_RESUME, text.SETTINGS_NEW]);
    const close = () => {
        open = false;
        confirming = false;
        cursor = 0;
    };
    return {
        get view(): SettingsView {
            return { open, confirming, cursor, options: options() };
        },
        get open() {
            return open;
        },
        toggle() {
            if (open) close();
            else open = true;
        },
        close,
        move(way: "up" | "down" | "left" | "right") {
            if (!open) return;
            const n = options().length;
            if (way === "up" || way === "left") cursor = (cursor + n - 1) % n;
            else cursor = (cursor + 1) % n;
        },
        /** Chooses an option (the one under the cursor, or `index`, for a click). */
        choose(index: number = cursor) {
            if (!open) return;
            cursor = index;
            if (!confirming) {
                if (index === 0) return close();
                confirming = true;
                cursor = 0; // "No" is under the cursor first: she must move to say yes.
                return;
            }
            if (index === 1) wanted = true;
            close();
        },
        /** B: back one step, or shut it. */
        back() {
            if (confirming) {
                confirming = false;
                cursor = 1;
            } else close();
        },
        /** She has said yes to starting again: read once. */
        takeNewGame(): boolean {
            const was = wanted;
            wanted = false;
            return was;
        }
    };
}
