import { routine } from "../schedule.ts";

/** Where Tariq is through the day (docs/characters/tariq.md): the default, and what changes it. */
export const SCHEDULE = routine({ indoors: true, roam: { x: 27, y: 18, width: 5, height: 4 } });
