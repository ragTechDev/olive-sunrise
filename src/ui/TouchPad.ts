import type { Action, Direction, Input } from "@ragtechdev/pixel-engine";
import { el, type Component } from "./dom.ts";
import "./TouchPad.css";

/** Within this fraction of the pad's width from its middle, a touch is on no arm. */
const DEAD_ZONE = 0.12;

const GLYPH: Readonly<Record<Direction, string>> = { up: "▲", down: "▼", left: "◀", right: "▶" };

/** One four-way pad. A thumb can slide from arm to arm without lifting, as on a handheld. */
function Cross(parent: HTMLElement, input: Input): void {
    const cross = el("div", "touch-pad__cross", parent);
    cross.setAttribute("role", "group");
    cross.setAttribute("aria-label", "Directional pad");
    const arms = {} as Record<Direction, HTMLElement>;
    for (const direction of Object.keys(GLYPH) as Direction[]) {
        const arm = el("span", `touch-pad__arm touch-pad__arm--${direction}`, cross);
        arm.textContent = GLYPH[direction];
        arm.setAttribute("aria-hidden", "true");
        arms[direction] = arm;
    }
    let held: Direction | undefined;
    let touching = false;
    const set = (next: Direction | undefined) => {
        if (held === next) return;
        if (held) {
            input.release(held);
            delete arms[held].dataset.lit;
        }
        if (next) {
            input.press(next);
            arms[next].dataset.lit = "";
        }
        held = next;
    };
    const read = (event: PointerEvent): Direction | undefined => {
        const rect = cross.getBoundingClientRect();
        const x = event.clientX - (rect.left + rect.width / 2);
        const y = event.clientY - (rect.top + rect.height / 2);
        if (Math.hypot(x, y) < rect.width * DEAD_ZONE) return undefined;
        return Math.abs(x) > Math.abs(y) ? (x < 0 ? "left" : "right") : y < 0 ? "up" : "down";
    };
    const end = () => {
        touching = false;
        set(undefined);
    };
    cross.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        cross.setPointerCapture?.(event.pointerId);
        touching = true;
        set(read(event));
    });
    cross.addEventListener("pointermove", (event) => {
        if (touching) set(read(event));
    });
    cross.addEventListener("pointerup", end);
    cross.addEventListener("pointercancel", end);
    cross.addEventListener("lostpointercapture", end);
    cross.addEventListener("contextmenu", (event) => event.preventDefault());
}

/** A button that holds an action while it is pressed, with its name under it. */
function Key(parent: HTMLElement, input: Input, action: Action, className: string, label: string, caption: string): void {
    const wrap = el("div", "touch-pad__wrap", parent);
    const button = el("button", `touch-pad__key ${className}`, wrap);
    button.type = "button";
    button.setAttribute("aria-label", label);
    el("span", "touch-pad__caption", wrap).textContent = caption;
    const press = () => {
        button.dataset.down = "";
        input.press(action);
    };
    const release = () => {
        delete button.dataset.down;
        input.release(action);
    };
    button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        button.setPointerCapture?.(event.pointerId);
        press();
    });
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
    button.addEventListener("contextmenu", (event) => event.preventDefault());
}

/**
 * Game Boy controls over the picture, for phones and tablets with no keyboard: a cross pad under the left thumb, B and A (tilted) under the
 * right, and START in the middle, as in the pixel-kit studio demo. They hold and release the same actions the keys do (B runs, A speaks or
 * clears, START opens the map). The stylesheet shows them only on touch screens and small windows.
 */
export function TouchPad(parent: HTMLElement, input: Input): Component {
    const root = el("div", "touch-pad", parent);
    root.setAttribute("role", "group");
    root.setAttribute("aria-label", "Touch controls");
    Cross(root, input);
    const center = el("div", "touch-pad__center", root);
    Key(center, input, "start", "touch-pad__pill", "Start: open the map", "Start");
    const buttons = el("div", "touch-pad__buttons", root);
    Key(buttons, input, "b", "touch-pad__round", "B: hold to run", "B");
    Key(buttons, input, "a", "touch-pad__round", "A: speak or clear", "A");
    return { root, update() {} };
}
