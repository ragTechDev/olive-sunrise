// Words only: what the screen's own boxes and buttons say, the hints under a sheet and the labels a screen reader reads. Edit freely; the
// components that show them are beside this file.
import type { ByInput, Counted, Message } from "../content/types.ts";

/** The game's picture, for a screen reader: what it is, and how to play. */
export const CANVAS: Message =
    "Olive Sunrise. Walk with the arrow keys or WASD. Z or Space speaks to or clears what is in front of you. F toggles full screen.";

/** Under the dialogue box: how to go on, and how to choose when there are choices. */
export const PRESS: { readonly next: ByInput; readonly choose: ByInput } = {
    next: { touch: "Press A", keys: "Press Space" },
    choose: { touch: "Up or down on the pad to choose, then press A", keys: "Up or down to choose, then press Space" }
};

/** At the foot of the picture while the opening plays. */
export const SKIP: Message = "Space or A to skip";

/** Under her old book, the pamphlet and the map: how to read on and put it down. */
export const BOOK_CLOSE: ByInput = { touch: "Tap or press A to close the book.", keys: "Click, or press A or B, to close the book." };
export const PAMPHLET_CLOSE: ByInput = {
    touch: "Drag to read on. Tap or press A to put it down.",
    keys: "Arrow keys, the wheel or a drag to read on. Click, or press A or B, to put it down."
};
/** Under the card in the middle of the screen when she is given something: how to put it away. */
export const NOTICE_CLOSE: ByInput = { touch: "Tap to go on.", keys: "Click, or press A or B, to go on." };
export const MAP_SHEET: { readonly label: Message; readonly title: Message; readonly open: Message; readonly how: ByInput } = {
    label: "Map",
    title: "The committee's map",
    /** The map icon beside the coins. */
    open: "Open the map",
    how: {
        touch: "Tap a place to go there, or move the head and press A. B or Start closes the map.",
        keys: "Click a place, or move the head with the arrow keys and press A. B or M closes the map."
    }
};

/** The touch controls, for a screen reader. */
export const TOUCH_PAD: {
    readonly controls: Message;
    readonly cross: Message;
    readonly stick: Message;
    readonly run: Message;
    readonly act: Message;
} = {
    controls: "Touch controls",
    cross: "Directional pad",
    stick: "Move: touch and drag",
    run: "Keep what you hold; hold to run",
    act: "Speak, clear or choose"
};

/** An empty square of the pockets panel, for a screen reader. */
export const SLOT_EMPTY: Message = "empty";

/** The date as the phone shows it, with a season in place of the month (`SEASONS` in `src/content/calendar.ts`). */
export const DATE: Message = "Day {day} {season}";

/** The phone, the purse and the pockets, for a screen reader. */
export const PHONE: { readonly flat: Message; readonly summary: Message } = {
    flat: "Phone: flat. Charge it at the station.",
    summary: "Phone: {date}, {time}, battery {battery} percent, {coins} coins."
};
export const PURSE: Counted = { one: "Purse: {count} note.", other: "Purse: {count} notes." };
export const POCKETS: { readonly summary: Message; readonly thing: Message; readonly list: Message; readonly empty: Message } = {
    summary: "Pockets, {used} of {size}: {things}.",
    /** One kind of thing in them: how many, and its name. */
    thing: "{count} {name}",
    /** Two of those, one after the other. */
    list: "{a}, {b}",
    empty: "Pockets: empty."
};
