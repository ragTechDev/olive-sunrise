import { fitWindow } from "@ragtechdev/pixel-engine";
import type { Size } from "@ragtechdev/pixel-engine";

/** About how tall the picture is in game pixels: about sixteen tiles. */
export const TARGET_HEIGHT = 256;
/** A phone held sideways shows the picture this many times larger than a desktop would, so people, tiles and text can be read in a short window. */
export const PHONE_LANDSCAPE_ZOOM = 3;

/**
 * The whole-number zoom and the view for a window. The picture is rounded up, not down, so it covers the window: at most one zoomed pixel
 * spills over the edge and is clipped. `phoneLandscape` (touch controls, wider than tall) zooms in `PHONE_LANDSCAPE_ZOOM` times further.
 */
export function fit(win: Size, phoneLandscape = false): { scale: number; view: Size } {
    const base = fitWindow(win, TARGET_HEIGHT).scale;
    const scale = phoneLandscape ? base * PHONE_LANDSCAPE_ZOOM : base;
    return { scale, view: { width: Math.max(1, Math.ceil(win.width / scale)), height: Math.max(1, Math.ceil(win.height / scale)) } };
}
