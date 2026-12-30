// Numbers for stamina, in percent of full (docs/systems/stamina.md). Nour begins the day hungry; her mother's bread fills her.
export const MAX_STAMINA = 100;
export const STAMINA_START = 20;
/** What her mother's bread fills her to: 65%, never full, for there is little food and nobody in the camp is ever quite full. */
export const FIRST_MEAL = 65;
/** Stamina a piece of rubble costs to clear. */
export const RUBBLE_COST = 10;
/** Seconds it takes to eat: a chew is a third of a second. */
export const EAT_SECONDS = 2.4;
/** Stamina fills while she eats in steps of this much. */
export const EAT_STEP = 5;

// How tired she looks (docs/systems/stamina.md). There is no meter: the body shows it. Stamina is checked from the top down, fatigue from the bottom up.
/** She wipes her brow at or below this much stamina, stoops at WORN_AT, and sits down when still at SPENT_AT. */
export const TIRED_AT = 50;
export const WORN_AT = 30;
export const SPENT_AT = 10;
/** Fatigue is 0 to 10. She holds her head and shakes it from WEARY_AT, and is drained (blue, sitting, heavy work waits for sleep) from DRAINED_AT. */
export const MAX_FATIGUE = 10;
export const WEARY_AT = 3;
export const DRAINED_AT = 6;
/** Fatigue a piece of heavy work adds when she is already spent, and a pass-out adds. */
export const SPENT_WORK_FATIGUE = 1;
export const FAINT_FATIGUE = 2;
/** She goes down (a slow fall) and lies for this many seconds in all after she passes out; then she is carried to the cot in the medical tent and wakes the next morning. */
export const FAINT_SECONDS = 6;
/** What a night's sleep does: it brings stamina up to MORNING_STAMINA (never full) and takes only part of the fatigue off. */
export const MORNING_STAMINA = 80;
export const SLEEP_FATIGUE_RELIEF = 4;

/**
 * When a state is reached she acts it out once, slowly, then holds the pose (or goes on as before): each frame lasts this many seconds, and
 * `BEAT_FRAMES` is how many frames each has. They match the kit's tiredness gestures (`test/stamina-body.test.mjs` checks).
 */
export const BEAT_FRAME_SECONDS = 0.7;
export const BEAT_FRAMES = { tired: 9, worn: 6, spent: 6, weary: 10, drained: 12 } as const;
