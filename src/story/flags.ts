// What is the case in the story just now, as names a `When` can ask for (`when: { state: ["aid-open"] }`, or `"!aid-open"` for the opposite).
// Each is worked out from what the story already remembers; this is the one list of them, so a typo in a `when` is caught by a test.
import type { Story } from "./types.ts";

export const FLAGS = ["aid-open", "table-filled", "father-in", "newspaper-with-mother", "copying-walk", "copying-work"] as const;
export type Flag = (typeof FLAGS)[number];

/** The flags that hold now. */
export const flagsOf = (story: Pick<Story, "aidOpen" | "tableFilled" | "fatherIn" | "newspaperWith" | "copying">): ReadonlySet<Flag> => {
    const on = new Set<Flag>();
    if (story.aidOpen) on.add("aid-open");
    if (story.tableFilled) on.add("table-filled");
    if (story.fatherIn) on.add("father-in");
    if (story.newspaperWith === "mother") on.add("newspaper-with-mother");
    if (story.copying === "walk") on.add("copying-walk");
    if (story.copying === "work") on.add("copying-work");
    return on;
};
