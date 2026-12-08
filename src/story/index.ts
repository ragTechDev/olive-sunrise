// The story, chapter by chapter (docs/story/chapters/). Chapter 1 is the only one so far.
export * from "./types.ts";
export { createStory } from "../chapters/ch1/index.ts";
export { linesFor } from "./dialogue.ts";
export { BOOK_AT, HOME_GOAL, LAPTOP_AT, PARTS_GOAL, RUBBLE_GOAL } from "../chapters/ch1/opening/ruin/rules.ts";
