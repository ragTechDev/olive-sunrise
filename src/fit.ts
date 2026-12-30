import { fitWindow } from "@ragtechdev/pixel-engine";
import type { Size } from "@ragtechdev/pixel-engine";

/** About how tall the picture is in game pixels: about sixteen tiles. */
export const TARGET_HEIGHT = 256;
/** A short window on a touch screen (a phone held sideways) shows the picture this many times larger than a desktop would, so people, tiles and text can be read. */
export const PHONE_LANDSCAPE_ZOOM = 2;
/** A touch window shorter than this, in CSS pixels, is short: a phone held sideways (390 to 430), not the iPhone Duo's outer screen turned (466). */
export const SHORT_WINDOW = 450;

/**
 * The whole-number zoom and the view for a window (docs/systems/window-fit.md). The picture is rounded up, not down, so it covers the window: at
 * most one zoomed pixel spills over the edge and is clipped.
 *
 * A desktop (`touch` false) takes the engine's zoom for its height. A touch screen takes the zoom it would have held upright, from its longer
 * side, so turning it keeps the same zoom and about the same area of the map (the iPhone Duo's near-square screens); a short touch window
 * (under `SHORT_WINDOW` tall) instead zooms `PHONE_LANDSCAPE_ZOOM` times further than a desktop, so a phone held sideways stays readable.
 */
export function fit(win: Size, touch = false): { scale: number; view: Size } {
    const base = fitWindow(win, TARGET_HEIGHT).scale;
    const upright = fitWindow({ width: win.height, height: Math.max(win.width, win.height) }, TARGET_HEIGHT).scale;
    const scale = !touch ? base : win.height < SHORT_WINDOW ? base * PHONE_LANDSCAPE_ZOOM : upright;
    return { scale, view: { width: Math.max(1, Math.ceil(win.width / scale)), height: Math.max(1, Math.ceil(win.height / scale)) } };
}
