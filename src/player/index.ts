// Nour, the player: not one of the neighbours (`src/npcs/`), because she is chosen and changed rather than met. Her look is a choice from fixed
// options only (no user-supplied art), resolving to an `AvatarConfig`, and her name and the camp's are plain text (docs/systems/player-choice.md).
export { NOUR_LOOK } from "./nour.ts";
export { cleanChoice, cleanLook, cleanName, LOOK_OPTIONS, playerChoice, playerLook, setPlayerChoice, type PlayerChoice } from "./rules.ts";

/** What she is called by default (a working name). Dialogue refers to her by the id "nour"; this is the label. */
export const NOUR_NAME = "Nour";

/** What the tent city is called by default (a working name). */
export const CAMP_NAME = "Tent City";
