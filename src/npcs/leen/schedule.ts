import { routine } from "../schedule.ts";

/** Where Leen is through the day (docs/characters/leen.md): the default, and what changes it. */
export const SCHEDULE = routine({ indoors: true, roam: { x: 28, y: 21, width: 5, height: 4 } });
