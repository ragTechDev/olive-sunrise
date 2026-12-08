// One way to say "when does this apply", shared by what people say (`src/npcs/<id>/dialogue/moments.ts`) and where they are
// (`src/npcs/<id>/schedule.ts`). A `When` leaves a key out to mean any value; the more keys it has, the more specific it is.
import type { Phase, When } from "../content/types.ts";

/** Where the story is, as far as a `When` can tell. A key left out is unknown, and a `When` that asks for it does not apply. */
export interface Moment {
    readonly chapter?: number;
    readonly day?: number;
    readonly phase: Phase;
    /** The hour of the clock. */
    readonly hour?: number;
    /** Hearts with each neighbour, by id. */
    readonly hearts?: Readonly<Record<string, number>>;
    /** What is the case in the story just now (see `src/story/flags.ts`). */
    readonly flags?: ReadonlySet<string>;
}

/** Whether a `When` holds at this moment, for the person `who` (hearts are counted with them). No `When` always holds. */
export const matches = (who: string, when: When | undefined, at: Moment): boolean => {
    if (!when) return true;
    if (when.chapter !== undefined && when.chapter !== at.chapter) return false;
    if (when.day !== undefined && when.day !== at.day) return false;
    if (when.hearts !== undefined && (at.hearts?.[who] ?? 0) < when.hearts) return false;
    if (when.hours !== undefined && !(at.hour !== undefined && at.hour >= when.hours[0] && at.hour < when.hours[1])) return false;
    if (when.phase !== undefined) {
        const phases: readonly Phase[] = Array.isArray(when.phase) ? when.phase : [when.phase as Phase];
        if (!phases.includes(at.phase)) return false;
    }
    // Every flag must hold; one written with a leading "!" must not.
    for (const flag of when.state ?? []) {
        const wanted = !flag.startsWith("!");
        if ((at.flags?.has(wanted ? flag : flag.slice(1)) ?? false) !== wanted) return false;
    }
    return true;
};

/** How many things a `When` asks for: the one that asks for more is heard first. */
export const specificity = (when: When | undefined): number => (when ? Object.values(when).filter((v) => v !== undefined).length : 0);
