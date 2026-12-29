// The words of the title scene (docs/systems/title-scene.md): the sign, the buttons and how it asks before a save is erased. Words only.
/** The game's name, lettered on the sign. */
export const TITLE_SIGN = "Olive Sunrise";
/** What a screen reader hears for the picture behind the sign. */
export const TITLE_PICTURE = "{player} and her neighbours stand together in {camp} at sunrise.";
export const TITLE_CONTINUE = "Continue";
export const TITLE_NEW = "New game";
/** Shown when Continue finds a save it cannot open (damaged, or from a version the game no longer reads). */
export const TITLE_UNREADABLE = "This saved game could not be opened. You can start a new one.";
/** Asked before a new game erases the save. */
export const TITLE_SURE = "Start a new game? The game you have saved will be erased.";
export const TITLE_YES = "Yes, start again";
export const TITLE_NO = "No, keep my game";
export const TITLE_KEYS = "Arrows or WASD: move · Space, Z or Enter: choose · Esc or X: back";
