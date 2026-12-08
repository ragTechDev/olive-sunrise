import { routine } from "../schedule.ts";
import { atTheAid } from "../aid.ts";

/** Where Basel is through the day (docs/characters/basel.md): the default, and what changes it. */
export const SCHEDULE = routine({ indoors: true, roam: { x: 26, y: 10, width: 5, height: 4 } }, [atTheAid("basel")]);
