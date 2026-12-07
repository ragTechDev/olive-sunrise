import type { Action, Direction, Input } from "@ragtechdev/pixel-engine";
import { attachCross, attachHoldButton } from "@ragtechdev/pixel-engine/dom";
import { el, type Component } from "./dom.ts";
import "./TouchPad.css";

const GLYPH: Readonly<Record<Direction, string>> = { up: "▲", down: "▼", left: "◀", right: "▶" };

/**
 * One four-way pad. The engine reads the touch (a thumb can slide from arm to arm without lifting, as on a handheld); this lights the
 * arm.
 */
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
    let lit: Direction | undefined;
    attachCross(cross, input, {
        onChange(next) {
            if (lit) delete arms[lit].dataset.lit;
            if (next) arms[next].dataset.lit = "";
            lit = next;
        }
    });
}

/** A button that holds an action while it is pressed, with its name under it. */
function Key(parent: HTMLElement, input: Input, action: Action, className: string, label: string, caption: string): void {
    const wrap = el("div", "touch-pad__wrap", parent);
    const button = el("button", `touch-pad__key ${className}`, wrap);
    button.type = "button";
    button.setAttribute("aria-label", label);
    el("span", "touch-pad__caption", wrap).textContent = caption;
    attachHoldButton(button, input, action, (down) => {
        if (down) button.dataset.down = "";
        else delete button.dataset.down;
    });
}

/**
 * Game Boy controls over the picture, for phones and tablets with no keyboard: a cross pad under the left thumb, B and A (tilted) under
 * the right, and START in the middle, as in the pixel-kit studio demo. They hold and release the same actions the keys do (B runs, A
 * speaks or clears, START opens the map). The stylesheet shows them only on touch devices (a coarse pointer), never on a desktop.
 */
export function TouchPad(parent: HTMLElement, input: Input): Component {
    const root = el("div", "touch-pad", parent);
    // Safari zooms the page on a double tap, and quick taps on the arrows are one: the browser is told not to handle any touch on the pad. The
    // pad itself reads pointer events, which still arrive.
    for (const type of ["touchstart", "touchmove", "touchend"])
        root.addEventListener(type, (event) => event.preventDefault(), { passive: false });
    root.setAttribute("role", "group");
    root.setAttribute("aria-label", "Touch controls");
    Cross(root, input);
    const center = el("div", "touch-pad__center", root);
    Key(center, input, "start", "touch-pad__pill", "Start: open the map", "Start");
    const buttons = el("div", "touch-pad__buttons", root);
    Key(buttons, input, "b", "touch-pad__round", "B: keep what you hold; hold to run", "B");
    Key(buttons, input, "a", "touch-pad__round", "A: speak or clear", "A");
    return { root, update() {} };
}
