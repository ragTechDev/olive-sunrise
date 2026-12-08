import { routine } from "../schedule.ts";

/** Where Samar is through the day (docs/characters/samar.md): the default, and what changes it. */
export const SCHEDULE = routine({ indoors: true, roam: { x: 9, y: 15, width: 5, height: 4 } });
