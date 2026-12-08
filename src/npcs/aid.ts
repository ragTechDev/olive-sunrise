// The give-out at the big white tent: while it is open Dalia stands behind the table and four neighbours come out of their tents to queue. Each of them
// adds this rule to their `schedule.ts`; the places are in `src/places/camp/aid.ts`.
import { AID } from "../places/camp/aid.ts";
import type { Rule } from "./schedule.ts";

/** The rule that puts this person at the give-out while it is open, or nothing if they are not one of its people. */
export const atTheAid = (id: string): Rule => {
    const when = { state: ["aid-open"] };
    if (id === "dalia") return { when, plan: { at: AID.dalia } };
    const place = AID.queue.find((q) => q.id === id);
    if (!place) throw new Error(`${id} is not at the give-out`);
    return { when, plan: { indoors: false, at: { x: place.x, y: place.y, facing: "left" } } };
};
