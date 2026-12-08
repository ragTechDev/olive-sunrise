import { routine } from "../schedule.ts";

/** Where Nabil is through the day (docs/characters/nabil.md): the default, and what changes it. */
export const SCHEDULE = routine({ indoors: true, roam: { x: 11, y: 27, width: 5, height: 4 } });
