import { routine } from "../schedule.ts";

/** Where Yara is through the day (docs/characters/yara.md): the default, and what changes it. */
export const SCHEDULE = routine({ indoors: true, roam: { x: 1, y: 9, width: 4, height: 6 } });
