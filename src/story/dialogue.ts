// What people say when Nour talks to them. The words are in each person's folder, `src/npcs/<id>/`; this picks which of them apply right now.
//   - `dialogue/moments.ts` (in each person's folder): sets of lines for a moment of the story, by chapter, phase, hearts or hour.
//   - `dialogue/anyday.ts`: what each person says on any day.
// The sets that match are heard first, most specific first, then what the person says on any day, in the language in use (src/i18n/).
import { ANYDAY, MOMENTS } from "../npcs/index.ts";
import { localized } from "../i18n/index.ts";
import type { DialogueSet } from "./types.ts";
import { matches, specificity, type Moment } from "./when.ts";

export type { Moment };

/** What each person says on any day, by `PersonDef.id`. */
export { ANYDAY };

/** Every set of lines, in the order of the story. */
export const SETS: readonly DialogueSet[] = MOMENTS;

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
        .sort(
            (a, b) =>
                (b.set.priority ?? 0) - (a.set.priority ?? 0) || specificity(b.set.when) - specificity(a.set.when) || a.index - b.index
        );
    return {
        key: mine.map(({ index }) => index).join(","),
        lines: [...mine.flatMap(({ set }) => localized(set.lines)), ...localized(anyday[who] ?? [])]
    };
}
