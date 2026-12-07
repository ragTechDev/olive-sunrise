import type { Action, Direction, Input } from "@ragtechdev/pixel-engine";
import { attachCross, attachHoldButton, attachStick } from "@ragtechdev/pixel-engine/dom";
import { getControls, type Controls } from "./controls.ts";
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

/** How far a thumb can drag the stick, in pixels. */
const STICK_RADIUS = 40;

/**
 * A floating stick: a thumb that lands anywhere on the left side of the picture puts the stick there, and dragging holds the direction until
 * it lifts. The engine reads the touch; this draws the base where the thumb landed and the thumb on it.
 */
function Stick(parent: HTMLElement, input: Input): void {
    const zone = el("div", "touch-pad__zone", parent);
    zone.setAttribute("role", "group");
    zone.setAttribute("aria-label", "Move: touch and drag");
    const base = el("span", "touch-pad__base", zone);
    const thumb = el("span", "touch-pad__thumb", zone);
    base.setAttribute("aria-hidden", "true");
    thumb.setAttribute("aria-hidden", "true");
    attachStick(zone, input, {
        radius: STICK_RADIUS,
        onChange({ active, base: at, thumb: to, direction }) {
            zone.toggleAttribute("data-active", active);
            if (direction) zone.dataset.direction = direction;
            else delete zone.dataset.direction;
            base.style.transform = `translate(${at.x}px, ${at.y}px)`;
            thumb.style.transform = `translate(${to.x}px, ${to.y}px)`;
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
 * Touch controls over the picture, for phones and tablets with no keyboard: a floating stick under the left thumb (or, by choice, a cross pad,
 * as on a handheld), B and A (tilted) under
 * the right, and START in the middle, as in the pixel-kit studio demo. They hold and release the same actions the keys do (B runs, A
 * speaks or clears, START opens the map). The stylesheet shows them only on touch devices (a coarse pointer), never on a desktop.
 */
export function TouchPad(parent: HTMLElement, input: Input): Component {
    const root = el("div", "touch-pad", parent);
    root.setAttribute("role", "group");
    root.setAttribute("aria-label", "Touch controls");
    Stick(root, input);
    Cross(root, input);
    const show = (controls: Controls) => void (root.dataset.mode = controls);
    show(getControls());
    window.addEventListener("olive-controls", (event) => show((event as CustomEvent<Controls>).detail));
    const center = el("div", "touch-pad__center", root);
    Key(center, input, "start", "touch-pad__pill", "Start: open the map", "Start");
    const buttons = el("div", "touch-pad__buttons", root);
    Key(buttons, input, "b", "touch-pad__round", "B: keep what you hold; hold to run", "B");
    Key(buttons, input, "a", "touch-pad__round", "A: speak or clear", "A");
    return { root, update() {} };
}
