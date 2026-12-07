// Which touch controls a phone shows: a floating stick (the default, as in most phone games) or the four-arrow pad. The choice is kept on the
// device, not in the saved game. TouchPad.ts shows it and the settings sheet changes it.
export type Controls = "stick" | "pad";

const KEY = "olive-controls";

/** A stand-in for the browser's storage, so this can be tested. */
type Store = Pick<Storage, "getItem" | "setItem">;

const browser = (): Store | undefined => {
    try {
        return typeof window === "undefined" ? undefined : window.localStorage;
    } catch {
        return undefined; // private browsing can refuse storage
    }
};

/** The kept choice, or the stick if none was made. */
export const getControls = (store: Store | undefined = browser()): Controls => (store?.getItem(KEY) === "pad" ? "pad" : "stick");

/** Keeps a choice and tells the page (`olive-controls`), so the pad changes at once. */
export const setControls = (controls: Controls, store: Store | undefined = browser()) => {
    try {
        store?.setItem(KEY, controls);
    } catch {
        // not kept this time; it still changes now
    }
    if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("olive-controls", { detail: controls }));
};
