import { routine } from "../schedule.ts";

/** Where Jana is through the day (docs/characters/jana.md): the default, and what changes it. */
export const SCHEDULE = routine({ indoors: true, roam: { x: 7, y: 23, width: 5, height: 4 } });
