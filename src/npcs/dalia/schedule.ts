import { routine } from "../schedule.ts";
import { atTheAid } from "../aid.ts";

/** Where Dalia is through the day (docs/characters/dalia.md): the default, and what changes it. */
export const SCHEDULE = routine({ roam: { x: 8, y: 5, width: 3, height: 4 } }, [atTheAid("dalia")]);
