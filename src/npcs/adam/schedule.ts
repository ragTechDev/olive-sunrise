import { routine } from "../schedule.ts";
import { atTheAid } from "../aid.ts";

/** Where Adam is through the day (docs/characters/adam.md): the default, and what changes it. */
export const SCHEDULE = routine({ indoors: true, roam: { x: 13, y: 25, width: 5, height: 4 } }, [atTheAid("adam")]);
