import { routine } from "../schedule.ts";

/** Where Mother is through the day (docs/characters/mother.md): the default, and what changes it. */
export const SCHEDULE = routine({}, [
    { when: { state: ["newspaper-with-mother"] }, plan: { pose: { armPose: "reach", emote: "question" } } }
]);
