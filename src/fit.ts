import { fitWindow } from "@ragtechdev/pixel-engine";
import type { Size } from "@ragtechdev/pixel-engine";

/** About how tall the picture is in game pixels: about sixteen tiles. */
export const TARGET_HEIGHT = 256;
/** A phone held sideways (a short touch screen) shows the picture up to this many times larger than its short side alone would, so people, tiles and text can be read. */
export const SHORT_TOUCH_ZOOM = 2;
/** A touch screen whose short side is under this, in CSS pixels, is short: a phone (344 to 430), not the iPhone Duo's outer screen (466). */
export const SHORT_SCREEN = 450;
/** A touch window narrower than this share of its screen's width (iPad Split View, a window on a touch laptop) is fitted to itself, not to the screen. */
export const PART_OF_SCREEN = 0.75;
/** The least a window fitted to itself shows, in tiles, along its short side and its long side (proposed: docs/systems/window-fit.md). */
export const MIN_TILES = { short: 6, long: 13 } as const;
const TILE = 16;

/** A touch screen as the page reads it: its size, either way round, and whether it is held sideways (from the screen, not the window). */
export interface TouchScreen {
    readonly screen: Size;
    readonly landscape: boolean;
}

/**
 * The whole-number zoom and the view for a window (docs/systems/window-fit.md). The picture is rounded up, not down, so it covers the window: at
 * most one zoomed pixel spills over the edge and is clipped.
 *
 * A desktop (no `touch`) takes the engine's zoom for the window's height. A touch screen's zoom is read from the screen, not the window, so
 * Safari's toolbars or the keyboard showing and hiding never change it: the zoom it has upright, from the screen's long side, so turning it keeps
 * about the same area of the map (the iPhone Duo's near-square screens, a tablet). A short screen held sideways zooms up to
 * `SHORT_TOUCH_ZOOM` times its short side's zoom, never less than upright, so a phone held sideways stays readable. A window much narrower than
 * its screen is fitted as if it were the screen, and never shows fewer than `MIN_TILES`.
 */
export function fit(win: Size, touch?: TouchScreen): { scale: number; view: Size } {
    const scale = touch ? touchZoom(win, touch) : fitWindow(win, TARGET_HEIGHT).scale;
    return { scale, view: { width: Math.max(1, Math.ceil(win.width / scale)), height: Math.max(1, Math.ceil(win.height / scale)) } };
}

const zoomFor = (height: number) => fitWindow({ width: height, height }, TARGET_HEIGHT).scale;

/** The zoom a whole screen gives, from its size and whether it is held sideways. */
function screenZoom({ screen, landscape }: TouchScreen): number {
    const short = Math.min(screen.width, screen.height);
    const upright = zoomFor(Math.max(screen.width, screen.height));
    return landscape && short < SHORT_SCREEN ? Math.max(upright, zoomFor(short) * SHORT_TOUCH_ZOOM) : upright;
}

function touchZoom(win: Size, touch: TouchScreen): number {
    const { screen, landscape } = touch;
    const across = landscape ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height);
    if (win.width >= across * PART_OF_SCREEN) return screenZoom(touch);
    // Only part of the screen: fitted to itself, and kept to the least it shows.
    const own = screenZoom({ screen: win, landscape: win.width > win.height });
    const most = Math.min(
        Math.floor(Math.min(win.width, win.height) / (MIN_TILES.short * TILE)),
        Math.floor(Math.max(win.width, win.height) / (MIN_TILES.long * TILE))
    );
    return Math.max(1, Math.min(own, most));
}
