// The player: not one of the neighbours (`src/npcs/`), because they are chosen and changed rather than met. By default this is Nour. Their look is a
// choice from fixed values only (no user-supplied art), resolving to an `AvatarConfig`; their gender sets the words that stand for them, and their
// name and the camp's are plain text (docs/systems/player-choice.md).
export { NOUR_HAIR, NOUR_LOOK } from "./nour.ts";
export {
    allowedValues,
    cleanChoice,
    cleanLook,
    cleanName,
    confirmChoice,
    controlApplies,
    DEFAULT_GENDER,
    DEFAULT_PICK,
    effectivePick,
    GENDERS,
    isGender,
    isNour,
    LOOK_CONTROLS,
    LOOK_TABS,
    lookOf,
    nameProblem,
    pickForGender,
    pickOf,
    playerChoice,
    playerGender,
    playerLook,
    sameLook,
    setPick,
    setPlayerChoice,
    startPick,
    stepPick,
    type Confirmed,
    type Gender,
    type LookControl,
    type LookControlId,
    type LookPick,
    type LookTab,
    type NameProblem,
    type PlayerChoice
} from "./rules.ts";

/** What she is called by default (a working name). Dialogue refers to the player by the id "nour"; this is the label. */
export const NOUR_NAME = "Nour";
