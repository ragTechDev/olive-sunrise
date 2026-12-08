import { routine } from "../schedule.ts";

/** Where Dunya is through the day (docs/characters/dunya.md): the default, and what changes it. */
export const SCHEDULE = routine({ indoors: true, roam: { x: 4, y: 17, width: 5, height: 4 } });
