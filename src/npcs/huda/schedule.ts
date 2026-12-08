import { routine } from "../schedule.ts";

/** Where Huda is through the day (docs/characters/huda.md): the default, and what changes it. */
export const SCHEDULE = routine({}, [{ when: { state: ["copying-work"] }, plan: { pose: { armPose: "work" } } }]);
