import { routine } from "../schedule.ts";
import { atTheAid } from "../aid.ts";

/** Where Bilal is through the day (docs/characters/bilal.md): the default, and what changes it. */
export const SCHEDULE = routine({ indoors: true, roam: { x: 9, y: 28, width: 5, height: 4 } }, [atTheAid("bilal")]);
