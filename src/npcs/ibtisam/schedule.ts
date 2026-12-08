import { routine } from "../schedule.ts";

/** Where Ibtisam is through the day (docs/characters/ibtisam.md): the default, and what changes it. */
export const SCHEDULE = routine({ indoors: true, roam: { x: 1, y: 21, width: 5, height: 4 } });
