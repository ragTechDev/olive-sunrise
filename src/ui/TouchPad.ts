import { buildIcon, type IconId } from "@ragtechdev/pixel-sprites";
import { isTouch } from "../touch.ts";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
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
/** Half the width of the thumb knob (the stylesheet draws it 36 px across). */
const THUMB_RADIUS = 18;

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

/** What each action button shows: the thing it does, drawn in the game's own pixel icons. */
const ICON: Readonly<Record<string, IconId>> = { a: "comment", b: "basket", start: "willage_map" };

/** A round button with an icon on it that holds an action while it is pressed. */
function Key(parent: HTMLElement, input: Input, action: Action, className: string, label: string): void {
    const button = el("button", `touch-pad__key ${className}`, parent);
    button.type = "button";
    button.setAttribute("aria-label", label);
    const canvas = el("canvas", "touch-pad__icon", button);
    const icon = buildIcon(ICON[action] ?? "comment");
    canvas.width = icon.width;
    canvas.height = icon.height;
    const ctx = canvas.getContext("2d");
    if (ctx) drawRaster(ctx, icon, 0, 0);
    attachHoldButton(button, input, action, (down) => {
        if (down) button.dataset.down = "";
        else delete button.dataset.down;
    });
}

/**
 * Touch controls over the picture, for phones and tablets with no keyboard, as in a mobile game: a floating stick under the left thumb (or, by
 * choice, a cross pad), and round buttons with icons under the right: speak or clear (A, shown only when there is something in front of her),
 * keep what you hold or hold to run (B) and the map (START). A tap anywhere moves the words on. They hold and release the same actions the keys do. The stylesheet shows them only on touch devices (a coarse pointer).
 */
export function TouchPad(parent: HTMLElement, input: Input, actAt?: () => { x: number; y: number } | undefined): Component {
    const root = el("div", "touch-pad", parent);
    // Safari zooms the page on a double tap, and quick taps on the arrows are one: the browser is told not to handle any touch on the pad. The
    // pad itself reads pointer events, which still arrive.
    for (const type of ["touchstart", "touchmove", "touchend"])
        root.addEventListener(type, (event) => event.preventDefault(), { passive: false });
    root.setAttribute("role", "group");
    root.setAttribute("aria-label", "Touch controls");
    Stick(root, input);
    Cross(root, input);
    const show = (controls: Controls) => void (root.dataset.mode = controls);
    show(getControls());
    window.addEventListener("olive-controls", (event) => show((event as CustomEvent<Controls>).detail));
    const buttons = el("div", "touch-pad__buttons", root);
    Key(buttons, input, "start", "touch-pad__small touch-pad__map", "Map");
    Key(buttons, input, "b", "touch-pad__mid touch-pad__run", "Keep what you hold; hold to run");
    // Speak or clear floats over the thing she faces, so it is made apart from the others (with no place of its own it sits in the corner).
    Key(actAt ? root : buttons, input, "a", `touch-pad__big touch-pad__do${actAt ? " touch-pad__float" : ""}`, "Speak or clear");
    const doKey = (actAt ? root : buttons).querySelector<HTMLElement>(".touch-pad__do")!;
    // A tap anywhere moves the words on (and shuts a page), so no button is needed for it.
    let reading = false;
    document.addEventListener("pointerdown", (event) => {
        if (!reading || !isTouch() || (event.target as HTMLElement | null)?.closest?.("button")) return;
        input.press("a");
        input.release("a");
    });
    return {
        root,
        update(story) {
            reading = story.busy || story.contactsOpen || story.bookOpen || story.pamphletOpen || story.openingTime !== undefined;
            // The action button comes only when there is something to act on, and never while the words are up.
            const at = reading ? undefined : actAt ? actAt() : { x: 0, y: 0 };
            doKey.hidden = !at;
            if (!at || !actAt) return;
            // It floats over the thing, just above its top edge, and stays on the picture.
            const canvas = document.querySelector("#game");
            if (!canvas) return;
            const picture = canvas.getBoundingClientRect();
            const pad = root.getBoundingClientRect();
            const half = doKey.offsetWidth / 2;
            const left = Math.min(Math.max(picture.left + at.x * picture.width, picture.left + half), picture.right - half);
            const bottom = Math.max(picture.top + at.y * picture.height - half / 4, picture.top + half * 2);
            doKey.style.left = `${left - pad.left - half}px`;
            doKey.style.top = `${bottom - pad.top - half * 2}px`;
        }
    };
}
