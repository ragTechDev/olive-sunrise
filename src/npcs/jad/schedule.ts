import { routine } from "../schedule.ts";

/** Where Jad is through the day (docs/characters/jad.md): the default, and what changes it. */
export const SCHEDULE = routine({ indoors: true, roam: { x: 29, y: 9, width: 5, height: 4 } });
