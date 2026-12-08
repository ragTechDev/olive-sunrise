import { routine } from "../schedule.ts";

/** Where Omar is through the day (docs/characters/omar.md): the default, and what changes it. */
export const SCHEDULE = routine({ indoors: true, roam: { x: 1, y: 6, width: 16, height: 3 } });
