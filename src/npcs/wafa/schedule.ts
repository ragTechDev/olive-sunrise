import { routine } from "../schedule.ts";

/** Where Wafa is through the day (docs/characters/wafa.md): the default, and what changes it. */
export const SCHEDULE = routine({ indoors: true, roam: { x: 10, y: 19, width: 5, height: 4 } });
