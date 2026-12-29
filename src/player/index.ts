// Nour, the player: not one of the neighbours (`src/npcs/`), because she is chosen and changed rather than met. Her look is a choice from fixed
// options only (no user-supplied art), resolving to an `AvatarConfig`, and her name and the camp's are plain text (docs/systems/player-choice.md).
export { NOUR_LOOK } from "./nour.ts";
export {
    cleanChoice,
    confirmChoice,
    cleanLook,
    cleanName,
    DEFAULT_PICK,
    LOOK_ROWS,
    lookOf,
    nameProblem,
    pickOf,
    playerChoice,
    playerLook,
    rowApplies,
    setPlayerChoice,
    stepPick,
    type Confirmed,
    type LookPick,
    type LookRow,
    type LookRowId,
    type NameProblem,
    type PlayerChoice
} from "./rules.ts";

/** What she is called by default (a working name). Dialogue refers to her by the id "nour"; this is the label. */
export const NOUR_NAME = "Nour";
