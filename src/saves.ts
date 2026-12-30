// The saved games the page keeps in localStorage: one that is kept as she plays (`auto`, loaded when the page opens) and any number of named ones,
// made from the console (`oliveSave.save("before-salma")`) to come back to a stage without replaying the day. What a save holds is in
// `src/world/save.ts`; this only keeps the text.
import type { PlayerChoice } from "./player/index.ts";
import type { World } from "./world/index.ts";
import { readableSave, savedChoice } from "./world/save.ts";

/** What the auto save is, for the title scene: none, one that loads, or one that is damaged or from a version this game does not read. */
export type SaveStatus = "none" | "ok" | "unreadable";

const PREFIX = "olive-sunrise:save:";
export const AUTO = "auto";

/** The part of the browser's storage this uses, so a test can give it a plain object. */
export interface Storage {
    getItem(key: string): string | null;
    setItem(key: string, value: string): void;
    removeItem(key: string): void;
    readonly length: number;
    key(index: number): string | null;
}

/** Whether a slot holds a save, and whether it can be loaded, without loading it (the title scene asks before the game is made). */
export function saveStatus(storage: Pick<Storage, "getItem">, slot: string = AUTO): SaveStatus {
    const text = storage.getItem(PREFIX + slot);
    return text === null ? "none" : readableSave(text) ? "ok" : "unreadable";
}

/** Erases a slot. */
export function clearSave(storage: Pick<Storage, "removeItem">, slot: string = AUTO): void {
    storage.removeItem(PREFIX + slot);
}

/** The player's choice kept in a slot, without loading the game (the title scene draws her before the game is made); the defaults if there is
 * none, or it cannot be read. */
export function choiceIn(storage: Pick<Storage, "getItem">, slot: string = AUTO): PlayerChoice {
    try {
        return savedChoice(storage.getItem(PREFIX + slot));
    } catch {
        // Storage is shut (some private windows throw on reading): the defaults.
        return savedChoice(null);
    }
}

export function createSaves(world: Pick<World, "save" | "load">, storage: Storage) {
    const keep = (slot: string, text: string): boolean => {
        try {
            storage.setItem(PREFIX + slot, text);
            return true;
        } catch {
            // Storage is full or shut (private windows): the game goes on without saving.
            return false;
        }
    };
    return {
        /** Keeps the game in a slot. False if this is not a quiet moment (or storage is shut). */
        save(slot: string = AUTO): boolean {
            const text = world.save();
            return text !== undefined && keep(slot, text);
        },
        /** Puts the game back from a slot. False if there is none, or it is from another version. */
        load(slot: string = AUTO): boolean {
            const text = storage.getItem(PREFIX + slot);
            return text !== null && world.load(text);
        },
        has: (slot: string = AUTO): boolean => storage.getItem(PREFIX + slot) !== null,
        /** Whether a slot holds a save, and whether it can be loaded, without loading it. */
        status: (slot: string = AUTO): SaveStatus => saveStatus(storage, slot),
        /** The text of a slot, to copy out and paste in elsewhere. */
        export: (slot: string = AUTO): string | null => storage.getItem(PREFIX + slot),
        import: (slot: string, text: string): boolean => keep(slot, text),
        /** The names of the slots there are. */
        list(): string[] {
            const names: string[] = [];
            for (let i = 0; i < storage.length; i += 1) {
                const key = storage.key(i);
                if (key?.startsWith(PREFIX)) names.push(key.slice(PREFIX.length));
            }
            return names.sort();
        },
        clear: (slot: string = AUTO): void => clearSave(storage, slot)
    };
}
