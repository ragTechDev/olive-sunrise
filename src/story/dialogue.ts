// What people say when Nour talks to them. The words are in `src/content/`; this picks which of them apply right now.
//   - `src/content/ch1/opening/camp.ts` (and the arcs after): sets of lines for a moment of the story, by phase, hearts or hour.
//   - `src/content/characters/<id>.ts`: what each person says on any day.
// The sets that match are heard first, most specific first, then what the person says on any day.
import { lines as dalia } from "../content/characters/dalia.ts";
import { lines as father } from "../content/characters/father.ts";
import { lines as hana } from "../content/characters/hana.ts";
import { lines as huda } from "../content/characters/huda.ts";
import { lines as karim } from "../content/characters/karim.ts";
import { lines as layla } from "../content/characters/layla.ts";
import { lines as lina } from "../content/characters/lina.ts";
import { lines as maryam } from "../content/characters/maryam.ts";
import { lines as mother } from "../content/characters/mother.ts";
import { lines as omar } from "../content/characters/omar.ts";
import { lines as rami } from "../content/characters/rami.ts";
import { lines as rana } from "../content/characters/rana.ts";
import { lines as sami } from "../content/characters/sami.ts";
import { lines as tala } from "../content/characters/tala.ts";
import { lines as yara } from "../content/characters/yara.ts";
import { lines as yousef } from "../content/characters/yousef.ts";
import { lines as amal } from "../content/characters/amal.ts";
import { lines as aya } from "../content/characters/aya.ts";
import { lines as zaid } from "../content/characters/zaid.ts";
import { lines as nada } from "../content/characters/nada.ts";
import { lines as hadi } from "../content/characters/hadi.ts";
import { lines as ghada } from "../content/characters/ghada.ts";
import { lines as bassam } from "../content/characters/bassam.ts";
import { lines as basel } from "../content/characters/basel.ts";
import { lines as reem } from "../content/characters/reem.ts";
import { lines as jad } from "../content/characters/jad.ts";
import { lines as salim } from "../content/characters/salim.ts";
import { lines as suha } from "../content/characters/suha.ts";
import { lines as tariq } from "../content/characters/tariq.ts";
import { lines as nadia } from "../content/characters/nadia.ts";
import { lines as dina } from "../content/characters/dina.ts";
import { lines as fadi } from "../content/characters/fadi.ts";
import { lines as wardeh } from "../content/characters/wardeh.ts";
import { lines as walid } from "../content/characters/walid.ts";
import { lines as ruba } from "../content/characters/ruba.ts";
import { lines as adam } from "../content/characters/adam.ts";
import { lines as leen } from "../content/characters/leen.ts";
import { lines as ibtisam } from "../content/characters/ibtisam.ts";
import { lines as mazen } from "../content/characters/mazen.ts";
import { lines as wafa } from "../content/characters/wafa.ts";
import { lines as nabil } from "../content/characters/nabil.ts";
import { lines as bilal } from "../content/characters/bilal.ts";
import { lines as jana } from "../content/characters/jana.ts";
import { lines as majd } from "../content/characters/majd.ts";
import { lines as samar } from "../content/characters/samar.ts";
import { lines as dunya } from "../content/characters/dunya.ts";
import { lines as fouad } from "../content/characters/fouad.ts";
import { lines as jamal } from "../content/characters/jamal.ts";
import { CAMP_TALK } from "../content/ch1/opening/camp.ts";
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
    hana,
    amal,
    aya,
    zaid,
    nada,
    hadi,
    ghada,
    bassam,
    basel,
    reem,
    jad,
    salim,
    suha,
    tariq,
    nadia,
    dina,
    fadi,
    wardeh,
    walid,
    ruba,
    adam,
    leen,
    ibtisam,
    mazen,
    wafa,
    nabil,
    bilal,
    jana,
    majd,
    samar,
    dunya,
    fouad,
    jamal
};

/** Every set of lines, in the order of the story. A new arc's file is added here. */
export const SETS: readonly DialogueSet[] = [...CAMP_TALK];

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
