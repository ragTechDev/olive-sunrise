/**
 * The windows that get the touch controls: touch screens and small windows. TouchPad.css uses the same query, so the words and the
 * buttons agree.
 */
export const TOUCH_QUERY = "(pointer: coarse), (max-width: 1024px)";

/** True while the touch controls are showing. Read it when the words are said, since a window can turn or be resized. */
export const isTouch = (): boolean =>
    typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia(TOUCH_QUERY).matches;
