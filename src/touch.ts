import type { TouchScreen } from "./fit.ts";
/**
 * The windows that get the touch controls: touch devices (a coarse pointer), whatever the window size. TouchPad.css uses the same query, so the words and the
 * buttons agree.
 */
export const TOUCH_QUERY = "(pointer: coarse)";

/** True while the touch controls are showing. Read it when the words are said, since a window can turn or be resized. */
export const isTouch = (): boolean =>
    typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(TOUCH_QUERY).matches;

/**
 * The touch screen as `fit` (src/fit.ts) reads it, or nothing on a desktop. Which way it is held comes from the screen, not the window's shape, so
 * an on-screen keyboard does not turn it: `screen.orientation`, then the older `window.orientation` (iOS), then the screen's own shape.
 */
export const touchScreen = (): TouchScreen | undefined => {
    if (!isTouch()) return undefined;
    const screen = { width: window.screen.width, height: window.screen.height };
    const type = window.screen.orientation?.type;
    const old = (window as { orientation?: unknown }).orientation;
    const landscape = type ? type.startsWith("landscape") : typeof old === "number" ? Math.abs(old) === 90 : screen.width > screen.height;
    return { screen, landscape };
};
