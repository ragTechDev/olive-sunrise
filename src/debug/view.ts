// What the debug panel shows, worked out with no page so it is tested in Node (docs/systems/debug-panel.md).
import { POINTS_PER_HEART, MAX_HEARTS } from "../systems/relationships/rules.ts";
import { ITEM_NAMES } from "../systems/trade/text.ts";
import { nameOf } from "../npcs/index.ts";
import type { DebugSave } from "./rules.ts";

export interface StageGroup {
    readonly chapter: string;
    /** The stage names, as `?stage=<chapter>/<name>` takes them, in the order they are met (the file names sort that way where they were made so). */
    readonly stages: readonly string[];
}

/** Groups the stage files (`../dev/stages/ch1/huda.json`) by chapter. */
export function groupStages(paths: readonly string[]): StageGroup[] {
    const by = new Map<string, string[]>();
    for (const path of paths) {
        const [, chapter, file] = /dev\/stages\/([^/]+)\/([^/]+)\.json$/.exec(path) ?? [];
        if (!chapter || !file) continue;
        by.set(chapter, [...(by.get(chapter) ?? []), file]);
    }
    return [...by].sort(([a], [b]) => a.localeCompare(b)).map(([chapter, stages]) => ({ chapter, stages }));
}

export interface PanelView {
    readonly phase: string;
    readonly errand: string;
    readonly hasMap: boolean;
    readonly day: number;
    readonly hour: number;
    /** The hour as HH:MM. */
    readonly time: string;
    readonly stamina: number;
    readonly phone: { readonly state: string; readonly charge: number };
    readonly coins: number;
    readonly cash: number;
    readonly items: readonly { readonly id: string; readonly name: string; readonly count: number }[];
    readonly hearts: Readonly<Record<string, number>>;
    readonly contacts: readonly string[];
    /** Their names, for reading. */
    readonly contactNames: readonly string[];
}

const num = (v: unknown, fallback: number): number => (typeof v === "number" && Number.isFinite(v) ? v : fallback);

export const clock = (hour: number): string => {
    const minutes = Math.round(hour * 60);
    return `${String(Math.floor(minutes / 60) % 24).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
};

/** The panel's numbers and words for a save, as the game now has it. */
export function panelView(save: DebugSave): PanelView {
    const s = save.story.state;
    const phase = String(s.phase ?? "errand");
    const phone = (s.phone ?? {}) as { state?: string; charge?: number };
    const items = Object.entries((s.items ?? {}) as Record<string, number>)
        .filter(([, count]) => count > 0)
        .map(([id, count]) => ({ id, name: ITEM_NAMES[id] ?? id, count }));
    const hearts = Object.fromEntries(
        Object.entries((s.hearts ?? {}) as Record<string, number>).map(([id, points]) => [
            id,
            Math.min(MAX_HEARTS, Math.floor(points / POINTS_PER_HEART))
        ])
    );
    const contacts = ((s.contacts ?? []) as string[]).slice();
    return {
        phase,
        errand: String(s.errand ?? "ask"),
        hasMap: phase !== "tent" && phase !== "errand",
        day: save.story.day,
        hour: save.story.hour,
        time: clock(save.story.hour),
        stamina: num(s.stamina, 0),
        phone: { state: phone.state ?? "none", charge: num(phone.charge, 100) },
        coins: num(s.coins, 0),
        cash: num(s.cash, 0),
        items,
        hearts,
        contacts,
        contactNames: contacts.map(nameOf)
    };
}
