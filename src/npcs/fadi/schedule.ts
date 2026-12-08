import { routine } from "../schedule.ts";

/** Where Fadi is through the day (docs/characters/fadi.md): the default, and what changes it. */
export const SCHEDULE = routine({ indoors: true, roam: { x: 17, y: 18, width: 5, height: 4 } });
