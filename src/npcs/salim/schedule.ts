import { routine } from "../schedule.ts";

/** Where Salim is through the day (docs/characters/salim.md): the default, and what changes it. */
export const SCHEDULE = routine({ indoors: true, roam: { x: 20, y: 10, width: 5, height: 4 } });
