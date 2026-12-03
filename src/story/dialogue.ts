// What people say when Nour talks to them. The words are in `content/`; this picks which of them apply right now.
//   - `content/ch1/day-1/camp.ts` (and the days after): sets of lines for a moment of the story.
//   - `content/characters/<id>.ts`: what each person says on any day.
// The sets that match are heard first, most specific first, then what the person says on any day.
import { lines as dalia } from "../../content/characters/dalia.ts";
import { lines as father } from "../../content/characters/father.ts";
import { lines as hana } from "../../content/characters/hana.ts";
import { lines as huda } from "../../content/characters/huda.ts";
import { lines as karim } from "../../content/characters/karim.ts";
import { lines as layla } from "../../content/characters/layla.ts";
import { lines as lina } from "../../content/characters/lina.ts";
import { lines as maryam } from "../../content/characters/maryam.ts";
import { lines as mother } from "../../content/characters/mother.ts";
import { lines as omar } from "../../content/characters/omar.ts";
import { lines as rami } from "../../content/characters/rami.ts";
import { lines as rana } from "../../content/characters/rana.ts";
import { lines as sami } from "../../content/characters/sami.ts";
import { lines as tala } from "../../content/characters/tala.ts";
import { lines as yara } from "../../content/characters/yara.ts";
import { lines as yousef } from "../../content/characters/yousef.ts";
import { CAMP_TALK } from "../../content/ch1/day-1/camp.ts";
import type { DialogueSet, Phase, When } from "./types.ts";

/** What each person says on any day, by `PersonDef.id` (Rana's id is "sister"). */
export const ANYDAY: Readonly<Record<string, readonly string[]>> = {
    mother,
    lina,
    sister: rana,
    father,
    huda,
    dalia,
    rami,
    yousef,
    layla,
    sami,
    maryam,
    omar,
    tala,
    yara,
    karim,
    hana
};

/** Every set of lines, in the order of the story. A new day's file is added here. */
export const SETS: readonly DialogueSet[] = [...CAMP_TALK];

/** Where the story is, as far as talk is concerned. */
export interface Moment {
    readonly chapter: number;
    readonly day: number;
    readonly phase: Phase;
}

const matches = (when: When | undefined, at: Moment): boolean => {
    if (!when) return true;
    if (when.chapter !== undefined && when.chapter !== at.chapter) return false;
    if (when.day !== undefined && when.day !== at.day) return false;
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
        .filter(({ set }) => set.who === who && matches(set.when, at))
        .sort((a, b) => specificity(b.set.when) - specificity(a.set.when) || a.index - b.index);
    return {
        key: mine.map(({ index }) => index).join(","),
        lines: [...mine.flatMap(({ set }) => set.lines), ...(anyday[who] ?? [])]
    };
}
