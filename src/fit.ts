import { fitWindow } from "@ragtechdev/pixel-engine";
import type { Size } from "@ragtechdev/pixel-engine";

/** About how tall the picture is in game pixels: about sixteen tiles. */
export const TARGET_HEIGHT = 256;
/** A phone held sideways (a short touch screen) shows the picture up to this many times larger than its short side alone would, so people, tiles and text can be read. */
export const SHORT_TOUCH_ZOOM = 2;
/** A touch screen whose short side is under this, in CSS pixels, is short: a phone (344 to 430), not the iPhone Duo's outer screen (466). */
export const SHORT_SCREEN = 450;
/**
 * A touch window narrower than this share of its screen's width as held, or shorter than this share of its height, is only part of the screen
 * (iPad Split View or Stage Manager, Android's split screen, a window on a touch laptop) and is fitted to itself. Safari's toolbars leave over
 * three quarters of the height, so they never count.
 */
export const PART_OF_SCREEN = { width: 0.75, height: 0.6 } as const;
/** The least a window that is only part of its screen shows, in tiles, along its short side and its long side (proposed: docs/systems/window-fit.md). */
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
 * Safari's toolbars showing and hiding never change it: the zoom it has upright, from the screen's long side, so turning it keeps about the same
 * area of the map (the iPhone Duo's near-square screens, a tablet). A short screen held sideways zooms up to `SHORT_TOUCH_ZOOM` times its short
 * side's zoom, never less than upright, so a phone held sideways stays readable. A window that is only part of its screen is fitted as if it were
 * the screen, and never shows fewer than `MIN_TILES`.
 *
 * The touch rule is a candidate for pixel-engine, next to `fitWindow` (`fitTouchScreen` on the pixel-kit branch `feat/touch-fit`); until that is released
 * the game keeps this copy, with its own numbers above.
 */
export function fit(win: Size, touch?: TouchScreen): { scale: number; view: Size } {
    const scale = touch ? touchScale(win, touch) : fitWindow(win, TARGET_HEIGHT).scale;
    return { scale, view: { width: Math.max(1, Math.ceil(win.width / scale)), height: Math.max(1, Math.ceil(win.height / scale)) } };
}

/** True when the picture has the short screen's larger zoom: a phone held sideways, filling its screen. The page's layout keys on it (`data-zoom="short"`). */
export function shortSideways(win: Size, touch?: TouchScreen): boolean {
    if (!touch || !touch.landscape || partOf(win, touch)) return false;
    return Math.min(touch.screen.width, touch.screen.height) < SHORT_SCREEN;
}

const zoomFor = (height: number) => fitWindow({ width: height, height }, TARGET_HEIGHT).scale;

/** The zoom a whole screen gives, from its size and whether it is held sideways. */
function screenZoom({ screen, landscape }: TouchScreen): number {
    const short = Math.min(screen.width, screen.height);
    const upright = zoomFor(Math.max(screen.width, screen.height));
    return landscape && short < SHORT_SCREEN ? Math.max(upright, zoomFor(short) * SHORT_TOUCH_ZOOM) : upright;
}

/** Whether the window is only part of its screen, as held. */
function partOf(win: Size, { screen, landscape }: TouchScreen): boolean {
    const short = Math.min(screen.width, screen.height);
    const long = Math.max(screen.width, screen.height);
    const [across, down] = landscape ? [long, short] : [short, long];
    return win.width < across * PART_OF_SCREEN.width || win.height < down * PART_OF_SCREEN.height;
}

function touchScale(win: Size, touch: TouchScreen): number {
    if (!partOf(win, touch)) return screenZoom(touch);
    // Only part of the screen: fitted to itself, and kept to the least it shows.
    const own = screenZoom({ screen: win, landscape: win.width > win.height });
    const most = Math.min(
        Math.floor(Math.min(win.width, win.height) / (MIN_TILES.short * TILE)),
        Math.floor(Math.max(win.width, win.height) / (MIN_TILES.long * TILE))
    );
    return Math.max(1, Math.min(own, most));
}
