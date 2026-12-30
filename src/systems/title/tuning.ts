// Numbers for the title scene (docs/systems/title-scene.md): how the gathering stands and how lightly it moves.
/** The hour the scene is lit at: the low gold light just after sunrise. */
export const TITLE_HOUR = 7.5;
/** Pixels between two people side by side in a row: a little less than an avatar's width, so they stand close. */
export const SPACING = 15;
/** How far behind the front row the back row stands, in pixels. */
export const ROW_GAP = 11;
/** A window wider than this, for its height, puts the sign and the buttons on the left and the gathering on the right (a phone held sideways). */
export const WIDE_RATIO = 19 / 10;
/** Where the front row's feet are, as a share of the picture: across and down in a window that is not wide, and down in a wide one. */
export const ANCHOR = { x: 0.5, y: 0.62 } as const;
export const ANCHOR_WIDE = { y: 0.68 } as const;
/**
 * In a wide window the sign and the buttons stand in a column just left of the gathering, and the two together sit in the middle of the
 * picture: how wide that column is (about the sign at its wide size), and the gap between it and the people, in pixels of the picture.
 */
export const COLUMN_WIDE = 66;
export const COLUMN_GAP = 10;
/** Each person blinks this long, once in every so many seconds (each at a different moment). */
export const BLINK_SECONDS = 0.16;
export const BLINK_EVERY = 4.5;
/** The child waves for this long, once in every so many seconds. */
export const WAVE_SECONDS = 1.4;
export const WAVE_EVERY = 9;
