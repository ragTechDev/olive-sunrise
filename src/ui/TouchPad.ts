import * as textEn from "./text.ts";
import { isTouch } from "../touch.ts";
import type { Action, Direction, Input } from "@ragtechdev/pixel-engine";
import { attachCross, attachHoldButton, attachStick } from "@ragtechdev/pixel-engine/dom";
import { getControls, type Controls } from "./controls.ts";
import { el, type Component } from "./dom.ts";
import "./TouchPad.css";
import { words } from "../i18n/index.ts";

const text = words(textEn);

const GLYPH: Readonly<Record<Direction, string>> = { up: "▲", down: "▼", left: "◀", right: "▶" };

/**
 * One four-way pad. The engine reads the touch (a thumb can slide from arm to arm without lifting, as on a handheld); this lights the
 * arm.
 */
function Cross(parent: HTMLElement, input: Input): void {
    const cross = el("div", "touch-pad__cross", parent);
    cross.setAttribute("role", "group");
    cross.setAttribute("aria-label", text.TOUCH_PAD.cross);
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
/** Half the width of the thumb knob (the stylesheet draws it 36 px across). */
const THUMB_RADIUS = 18;

/**
 * A floating stick: a thumb that lands anywhere on the left side of the picture puts the stick there, and dragging holds the direction until
 * it lifts. The engine reads the touch; this draws the base where the thumb landed and the thumb on it.
 */
function Stick(parent: HTMLElement, input: Input): void {
    const zone = el("div", "touch-pad__zone", parent);
    zone.setAttribute("role", "group");
    zone.setAttribute("aria-label", text.TOUCH_PAD.stick);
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
            // The stick follows a thumb that drags on past the zone, so it is kept on the screen: drawn inside the pad's edges, never cut off.
            const zoneBox = zone.getBoundingClientRect();
            const padBox = parent.getBoundingClientRect();
            const shift =
                Math.min(Math.max(at.x, padBox.left - zoneBox.left + STICK_RADIUS), padBox.right - zoneBox.left - STICK_RADIUS) - at.x;
            base.style.transform = `translate(${at.x + shift}px, ${at.y}px)`;
            const thumbX = Math.min(
                Math.max(to.x + shift, padBox.left - zoneBox.left + THUMB_RADIUS),
                padBox.right - zoneBox.left - THUMB_RADIUS
            );
            thumb.style.transform = `translate(${thumbX}px, ${to.y}px)`;
        }
    });
}

/** A round button, lettered A or B, that holds an action while it is pressed. */
function Key(parent: HTMLElement, input: Input, action: Action, className: string, label: string): void {
    const button = el("button", `touch-pad__key ${className}`, parent);
    button.type = "button";
    button.setAttribute("aria-label", label);
    const letter = el("span", "touch-pad__letter", button);
    letter.textContent = action.toUpperCase();
    letter.setAttribute("aria-hidden", "true");
    attachHoldButton(button, input, action, (down) => {
        if (down) button.dataset.down = "";
        else delete button.dataset.down;
    });
}

/**
 * Touch controls over the picture, for phones and tablets with no keyboard, as in a mobile game: a floating stick under the left thumb (or, by
 * choice, a cross pad), and round buttons under the right, fixed in place as on a handheld: A speaks, clears, confirms and moves a thing in the
 * pockets panel to her hands; B keeps what you hold, runs when held and shuts a panel. A tap anywhere moves the words on. They hold and release the same actions the keys do. The stylesheet shows them only on touch devices (a coarse pointer).
 */
export function TouchPad(parent: HTMLElement, input: Input): Component {
    const root = el("div", "touch-pad", parent);
    // Safari zooms the page on a double tap, and quick taps on the arrows are one: the browser is told not to handle any touch on the pad. The
    // pad itself reads pointer events, which still arrive.
    for (const type of ["touchstart", "touchmove", "touchend"])
        root.addEventListener(type, (event) => event.preventDefault(), { passive: false });
    root.setAttribute("role", "group");
    root.setAttribute("aria-label", text.TOUCH_PAD.controls);
    Stick(root, input);
    Cross(root, input);
    const show = (controls: Controls) => void (root.dataset.mode = controls);
    show(getControls());
    window.addEventListener("olive-controls", (event) => show((event as CustomEvent<Controls>).detail));
    const buttons = el("div", "touch-pad__buttons", root);
    Key(buttons, input, "b", "touch-pad__mid touch-pad__run", text.TOUCH_PAD.run);
    // A is always there, in the same place under the right thumb: it speaks, clears, and in the pockets panel moves a thing to her hands.
    Key(buttons, input, "a", "touch-pad__big touch-pad__do", text.TOUCH_PAD.act);
    // A tap anywhere moves the words on (and shuts a page), so no button is needed for it.
    let reading = false;
    // At a choice the stick and the cross are for moving the marker, so a touch on them must not also count as the tap that confirms it.
    let choosing = false;
    document.addEventListener("pointerdown", (event) => {
        const target = event.target as HTMLElement | null;
        if (!reading || !isTouch() || target?.closest?.("button")) return;
        if (choosing && target?.closest?.(".touch-pad__zone, .touch-pad__cross")) return;
        input.press("a");
        input.release("a");
    });
    return {
        root,
        update(story) {
            // A tap anywhere moves the words on, so those are the moments it is read for.
            choosing = (story.dialogue.line?.choices?.length ?? 0) > 0;
            reading =
                story.busy ||
                story.notice !== undefined ||
                story.contactsOpen ||
                story.bookOpen ||
                story.pamphletOpen ||
                story.openingTime !== undefined;
        }
    };
}
