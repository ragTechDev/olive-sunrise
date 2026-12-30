import { fitWindow } from "@ragtechdev/pixel-engine";
import type { Size } from "@ragtechdev/pixel-engine";

/** About how tall the picture is in game pixels: about sixteen tiles. */
export const TARGET_HEIGHT = 256;
/** A phone held sideways (a short touch screen, wider than tall) shows the picture this many times larger than its height alone would, so people, tiles and text can be read. */
export const SHORT_TOUCH_ZOOM = 2;
/** A touch screen whose short side is under this, in CSS pixels, is short: a phone (375 to 430), not the iPhone Duo's outer screen (466). */
export const SHORT_SCREEN = 450;

/**
 * The whole-number zoom and the view for a window (docs/systems/window-fit.md). The picture is rounded up, not down, so it covers the window: at
 * most one zoomed pixel spills over the edge and is clipped.
 *
 * A desktop (no `screen`) takes the engine's zoom for the window's height. A touch screen passes its screen's size (`screen.width` and
 * `screen.height`, either way round), and its zoom is read from that, not from the window, so Safari's toolbars or the keyboard showing and
 * hiding never change it: the zoom it has upright, from the screen's long side, so turning it keeps about the same area of the map (the iPhone
 * Duo's near-square screens, a tablet); a short screen (under `SHORT_SCREEN`) held sideways instead zooms `SHORT_TOUCH_ZOOM` times its short
 * side's zoom, so a phone held sideways stays readable.
 */
export function fit(win: Size, screen?: Size): { scale: number; view: Size } {
    const scale = screen ? touchZoom(win, screen) : fitWindow(win, TARGET_HEIGHT).scale;
    return { scale, view: { width: Math.max(1, Math.ceil(win.width / scale)), height: Math.max(1, Math.ceil(win.height / scale)) } };
}

/** The zoom on a touch screen, from the screen's own size and whether the window is held sideways. */
function touchZoom(win: Size, screen: Size): number {
    const short = Math.min(screen.width, screen.height);
    const long = Math.max(screen.width, screen.height);
    const zoomFor = (height: number) => fitWindow({ width: height, height }, TARGET_HEIGHT).scale;
    if (short < SHORT_SCREEN && win.width > win.height) return zoomFor(short) * SHORT_TOUCH_ZOOM;
    return zoomFor(long);
}
