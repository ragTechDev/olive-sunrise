// What a person is doing now, by their schedule (`src/npcs/<id>/schedule.ts`).
import { planAt, type PersonDef, type Plan } from "../npcs/index.ts";
import { flagsOf } from "../story/flags.ts";
import type { Runtime } from "./runtime.ts";

/** The person's default plan with the rules for this hour and step of the story laid over it. */
export const planOf = (rt: Runtime, def: PersonDef): Plan =>
    planAt(def.schedule, { hour: rt.story.clock.hour, phase: rt.story.phase, flags: flagsOf(rt.story) }, def.id);
