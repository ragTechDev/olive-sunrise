// How the title scene hands the keyboard over to the game (docs/systems/title-scene.md). The game's keyboard (the engine's `attachKeyboard`) is
// attached the moment the title is left, and it takes every keydown as a press, auto-repeats too; so a key that leaves the title leaves it only
// once it is released, and until then the title keeps every key to itself, and a held Space or Z never reaches the opening. No DOM here, so it is
// tested in Node.

export interface HandOver {
    /** Leave now (a click or a tap), or, given the key that chose, once that key is released. Only ever leaves once. */
    leave(code?: string): void;
    /** Whether the title is waiting for a key to be released: every key is then the title's, not the page's. */
    readonly waiting: boolean;
    /** A key came up: leaves if it is the one waited for. True if the title took it. */
    up(code: string): boolean;
    /** The window lost the focus, so the key's release may never be heard: leave now. */
    blur(): void;
}

export function createHandOver(leave: () => void): HandOver {
    let pending: string | undefined;
    let left = false;
    const go = () => {
        pending = undefined;
        if (left) return;
        left = true;
        leave();
    };
    return {
        leave(code) {
            if (left || pending !== undefined) return;
            if (code === undefined) go();
            else pending = code;
        },
        get waiting() {
            return pending !== undefined;
        },
        up(code) {
            if (pending === undefined) return false;
            if (code === pending) go();
            return true;
        },
        blur() {
            if (pending !== undefined) go();
        }
    };
}
