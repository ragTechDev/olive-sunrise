// What people say when Nour talks to them. The words are in each person's folder, `src/npcs/<id>/`; this picks which of them apply right now.
//   - `dialogue/moments.ts` (in each person's folder): sets of lines for a moment of the story, by chapter, phase, hearts or hour.
//   - `dialogue/anyday.ts`: what each person says on any day.
// The sets that match are heard first, most specific first, then what the person says on any day.
import { ANYDAY, MOMENTS } from "../npcs/index.ts";
import type { DialogueSet, Phase, When } from "./types.ts";

/** What each person says on any day, by `PersonDef.id`. */
export { ANYDAY };

/** Every set of lines, in the order of the story. */
export const SETS: readonly DialogueSet[] = MOMENTS;

/** Where the story is, as far as talk is concerned. */
export interface Moment {
    readonly chapter: number;
    readonly phase: Phase;
    /** The day count, for what the calendar schedules. */
    readonly day?: number;
    /** The hour of the clock. */
    readonly hour?: number;
    /** Hearts with each neighbour, by id. */
    readonly hearts?: Readonly<Record<string, number>>;
}

const matches = (who: string, when: When | undefined, at: Moment): boolean => {
    if (!when) return true;
    if (when.chapter !== undefined && when.chapter !== at.chapter) return false;
    if (when.day !== undefined && when.day !== at.day) return false;
    if (when.hearts !== undefined && (at.hearts?.[who] ?? 0) < when.hearts) return false;
    if (when.hours !== undefined && !(at.hour !== undefined && at.hour >= when.hours[0] && at.hour < when.hours[1])) return false;
    if (when.phase !== undefined) {
        const phases: readonly Phase[] = Array.isArray(when.phase) ? when.phase : [when.phase as Phase];
        if (!phases.includes(at.phase)) return false;
    }
    return true;
};

const specificity = (when: When | undefined) => (when ? Object.values(when).filter((v) => v !== undefined).length : 0);

/**
 * What a person says now, and a key that changes when the set of lines does, so the talk starts again from the first line when the story moves on.
 * The sets are given for tests; the game uses all of them.
 */
export function linesFor(
    who: string,
    at: Moment,
    sets: readonly DialogueSet[] = SETS,
    anyday: Readonly<Record<string, readonly string[]>> = ANYDAY
): { readonly key: string; readonly lines: readonly string[] } {
    const mine = sets
        .map((set, index) => ({ set, index }))
        .filter(({ set }) => set.who === who && matches(who, set.when, at))
        .sort((a, b) => specificity(b.set.when) - specificity(a.set.when) || a.index - b.index);
    return {
        key: mine.map(({ index }) => index).join(","),
        lines: [...mine.flatMap(({ set }) => set.lines), ...(anyday[who] ?? [])]
    };
}
