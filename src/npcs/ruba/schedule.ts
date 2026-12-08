import { routine } from "../schedule.ts";

/** Where Ruba is through the day (docs/characters/ruba.md): the default, and what changes it. */
export const SCHEDULE = routine({ indoors: true, roam: { x: 16, y: 25, width: 5, height: 4 } });
