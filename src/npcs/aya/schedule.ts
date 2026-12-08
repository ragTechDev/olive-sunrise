import { routine } from "../schedule.ts";
import { atTheAid } from "../aid.ts";

/** Where Aya is through the day (docs/characters/aya.md): the default, and what changes it. */
export const SCHEDULE = routine({ indoors: true, roam: { x: 19, y: 5, width: 5, height: 4 } }, [atTheAid("aya")]);
