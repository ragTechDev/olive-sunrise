// Everyone Nour can talk to, one folder each in this directory, matching `docs/characters/`: `profile.ts` (look, room, where they stand, how they idle)
// `schedule.ts` (where they are through the day) and their words: `anyday.ts` (any day) and `moments.ts` (a moment of the story). Nour herself is in
// `src/player/`. A new person is a new folder and one line in each list below.
import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PlaceId } from "../places/types.ts";
import { NOUR_LOOK } from "../player/index.ts";
import { MOTHER } from "./mother/profile.ts";
import { LINA } from "./lina/profile.ts";
import { RANA } from "./rana/profile.ts";
import { FATHER } from "./father/profile.ts";
import { HUDA } from "./huda/profile.ts";
import { DALIA } from "./dalia/profile.ts";
import { RAMI } from "./rami/profile.ts";
import { YOUSEF } from "./yousef/profile.ts";
import { LAYLA } from "./layla/profile.ts";
import { SAMI } from "./sami/profile.ts";
import { MARYAM } from "./maryam/profile.ts";
import { OMAR } from "./omar/profile.ts";
import { TALA } from "./tala/profile.ts";
import { YARA } from "./yara/profile.ts";
import { KARIM } from "./karim/profile.ts";
import { HANA } from "./hana/profile.ts";
import { AMAL } from "./amal/profile.ts";
import { AYA } from "./aya/profile.ts";
import { ZAID } from "./zaid/profile.ts";
import { NADA } from "./nada/profile.ts";
import { HADI } from "./hadi/profile.ts";
import { GHADA } from "./ghada/profile.ts";
import { BASSAM } from "./bassam/profile.ts";
import { BASEL } from "./basel/profile.ts";
import { REEM } from "./reem/profile.ts";
import { JAD } from "./jad/profile.ts";
import { SALIM } from "./salim/profile.ts";
import { SUHA } from "./suha/profile.ts";
import { TARIQ } from "./tariq/profile.ts";
import { NADIA } from "./nadia/profile.ts";
import { DINA } from "./dina/profile.ts";
import { FADI } from "./fadi/profile.ts";
import { WARDEH } from "./wardeh/profile.ts";
import { WALID } from "./walid/profile.ts";
import { RUBA } from "./ruba/profile.ts";
import { ADAM } from "./adam/profile.ts";
import { LEEN } from "./leen/profile.ts";
import { IBTISAM } from "./ibtisam/profile.ts";
import { MAZEN } from "./mazen/profile.ts";
import { WAFA } from "./wafa/profile.ts";
import { NABIL } from "./nabil/profile.ts";
import { BILAL } from "./bilal/profile.ts";
import { JANA } from "./jana/profile.ts";
import { MAJD } from "./majd/profile.ts";
import { SAMAR } from "./samar/profile.ts";
import { DUNYA } from "./dunya/profile.ts";
import { FOUAD } from "./fouad/profile.ts";
import { JAMAL } from "./jamal/profile.ts";
import { SALMA_LOOK } from "./salma/profile.ts";
import type { DialogueSet } from "../content/types.ts";
import type { PersonDef } from "./types.ts";
import { lines as adamLines } from "./adam/anyday.ts";
import { moments as adamMoments } from "./adam/moments.ts";
import { lines as amalLines } from "./amal/anyday.ts";
import { moments as amalMoments } from "./amal/moments.ts";
import { lines as ayaLines } from "./aya/anyday.ts";
import { moments as ayaMoments } from "./aya/moments.ts";
import { lines as baselLines } from "./basel/anyday.ts";
import { moments as baselMoments } from "./basel/moments.ts";
import { lines as bassamLines } from "./bassam/anyday.ts";
import { moments as bassamMoments } from "./bassam/moments.ts";
import { lines as bilalLines } from "./bilal/anyday.ts";
import { moments as bilalMoments } from "./bilal/moments.ts";
import { lines as daliaLines } from "./dalia/anyday.ts";
import { moments as daliaMoments } from "./dalia/moments.ts";
import { lines as dinaLines } from "./dina/anyday.ts";
import { moments as dinaMoments } from "./dina/moments.ts";
import { lines as dunyaLines } from "./dunya/anyday.ts";
import { moments as dunyaMoments } from "./dunya/moments.ts";
import { lines as fadiLines } from "./fadi/anyday.ts";
import { moments as fadiMoments } from "./fadi/moments.ts";
import { lines as fatherLines } from "./father/anyday.ts";
import { moments as fatherMoments } from "./father/moments.ts";
import { lines as fouadLines } from "./fouad/anyday.ts";
import { moments as fouadMoments } from "./fouad/moments.ts";
import { lines as ghadaLines } from "./ghada/anyday.ts";
import { moments as ghadaMoments } from "./ghada/moments.ts";
import { lines as hadiLines } from "./hadi/anyday.ts";
import { moments as hadiMoments } from "./hadi/moments.ts";
import { lines as hanaLines } from "./hana/anyday.ts";
import { moments as hanaMoments } from "./hana/moments.ts";
import { lines as hudaLines } from "./huda/anyday.ts";
import { moments as hudaMoments } from "./huda/moments.ts";
import { lines as ibtisamLines } from "./ibtisam/anyday.ts";
import { moments as ibtisamMoments } from "./ibtisam/moments.ts";
import { lines as jadLines } from "./jad/anyday.ts";
import { moments as jadMoments } from "./jad/moments.ts";
import { lines as jamalLines } from "./jamal/anyday.ts";
import { moments as jamalMoments } from "./jamal/moments.ts";
import { lines as janaLines } from "./jana/anyday.ts";
import { moments as janaMoments } from "./jana/moments.ts";
import { lines as karimLines } from "./karim/anyday.ts";
import { moments as karimMoments } from "./karim/moments.ts";
import { lines as laylaLines } from "./layla/anyday.ts";
import { moments as laylaMoments } from "./layla/moments.ts";
import { lines as leenLines } from "./leen/anyday.ts";
import { moments as leenMoments } from "./leen/moments.ts";
import { lines as linaLines } from "./lina/anyday.ts";
import { moments as linaMoments } from "./lina/moments.ts";
import { lines as majdLines } from "./majd/anyday.ts";
import { moments as majdMoments } from "./majd/moments.ts";
import { lines as maryamLines } from "./maryam/anyday.ts";
import { moments as maryamMoments } from "./maryam/moments.ts";
import { lines as mazenLines } from "./mazen/anyday.ts";
import { moments as mazenMoments } from "./mazen/moments.ts";
import { lines as motherLines } from "./mother/anyday.ts";
import { moments as motherMoments } from "./mother/moments.ts";
import { lines as nabilLines } from "./nabil/anyday.ts";
import { moments as nabilMoments } from "./nabil/moments.ts";
import { lines as nadaLines } from "./nada/anyday.ts";
import { moments as nadaMoments } from "./nada/moments.ts";
import { lines as nadiaLines } from "./nadia/anyday.ts";
import { moments as nadiaMoments } from "./nadia/moments.ts";
import { lines as omarLines } from "./omar/anyday.ts";
import { moments as omarMoments } from "./omar/moments.ts";
import { lines as ramiLines } from "./rami/anyday.ts";
import { moments as ramiMoments } from "./rami/moments.ts";
import { lines as ranaLines } from "./rana/anyday.ts";
import { moments as ranaMoments } from "./rana/moments.ts";
import { lines as reemLines } from "./reem/anyday.ts";
import { moments as reemMoments } from "./reem/moments.ts";
import { lines as rubaLines } from "./ruba/anyday.ts";
import { moments as rubaMoments } from "./ruba/moments.ts";
import { lines as salimLines } from "./salim/anyday.ts";
import { moments as salimMoments } from "./salim/moments.ts";
import { lines as samarLines } from "./samar/anyday.ts";
import { moments as samarMoments } from "./samar/moments.ts";
import { lines as samiLines } from "./sami/anyday.ts";
import { moments as samiMoments } from "./sami/moments.ts";
import { lines as suhaLines } from "./suha/anyday.ts";
import { moments as suhaMoments } from "./suha/moments.ts";
import { lines as talaLines } from "./tala/anyday.ts";
import { moments as talaMoments } from "./tala/moments.ts";
import { lines as tariqLines } from "./tariq/anyday.ts";
import { moments as tariqMoments } from "./tariq/moments.ts";
import { lines as wafaLines } from "./wafa/anyday.ts";
import { moments as wafaMoments } from "./wafa/moments.ts";
import { lines as walidLines } from "./walid/anyday.ts";
import { moments as walidMoments } from "./walid/moments.ts";
import { lines as wardehLines } from "./wardeh/anyday.ts";
import { moments as wardehMoments } from "./wardeh/moments.ts";
import { lines as yaraLines } from "./yara/anyday.ts";
import { moments as yaraMoments } from "./yara/moments.ts";
import { lines as yousefLines } from "./yousef/anyday.ts";
import { moments as yousefMoments } from "./yousef/moments.ts";
import { lines as zaidLines } from "./zaid/anyday.ts";
import { moments as zaidMoments } from "./zaid/moments.ts";

export type { PersonDef, Pose, Roam } from "./types.ts";
export type { Plan, Rule, Schedule } from "./schedule.ts";
export { planAt, homeFrom, routine, EVENING_FROM } from "./schedule.ts";
export { SALMA_LOOK } from "./salma/profile.ts";
export { STATESMEN } from "./statesmen.ts";

/** The family in the tent, Huda in the blue one and the neighbours in the camp, in the order they are drawn. Names and words are placeholders. */
export const PEOPLE: readonly PersonDef[] = [
    MOTHER,
    LINA,
    RANA,
    FATHER,
    HUDA,
    DALIA,
    RAMI,
    YOUSEF,
    LAYLA,
    SAMI,
    MARYAM,
    OMAR,
    TALA,
    YARA,
    KARIM,
    HANA,
    AMAL,
    AYA,
    ZAID,
    NADA,
    HADI,
    GHADA,
    BASSAM,
    BASEL,
    REEM,
    JAD,
    SALIM,
    SUHA,
    TARIQ,
    NADIA,
    DINA,
    FADI,
    WARDEH,
    WALID,
    RUBA,
    ADAM,
    LEEN,
    IBTISAM,
    MAZEN,
    WAFA,
    NABIL,
    BILAL,
    JANA,
    MAJD,
    SAMAR,
    DUNYA,
    FOUAD,
    JAMAL
];

export const peopleIn = (place: PlaceId): readonly PersonDef[] => PEOPLE.filter((p) => p.place === place);

/** Who looks like what, by the name a line of dialogue gives its speaker: the dialogue box shows them above it. */
export const LOOK_OF: Readonly<Record<string, AvatarConfig>> = {
    Nour: NOUR_LOOK,
    Salma: SALMA_LOOK,
    ...Object.fromEntries(PEOPLE.map((p) => [p.name, p.look]))
};

/** What each person says on any day, by `PersonDef.id` (their `anyday.ts`). */
export const ANYDAY: Readonly<Record<string, readonly string[]>> = {
    adam: adamLines,
    amal: amalLines,
    aya: ayaLines,
    basel: baselLines,
    bassam: bassamLines,
    bilal: bilalLines,
    dalia: daliaLines,
    dina: dinaLines,
    dunya: dunyaLines,
    fadi: fadiLines,
    father: fatherLines,
    fouad: fouadLines,
    ghada: ghadaLines,
    hadi: hadiLines,
    hana: hanaLines,
    huda: hudaLines,
    ibtisam: ibtisamLines,
    jad: jadLines,
    jamal: jamalLines,
    jana: janaLines,
    karim: karimLines,
    layla: laylaLines,
    leen: leenLines,
    lina: linaLines,
    majd: majdLines,
    maryam: maryamLines,
    mazen: mazenLines,
    mother: motherLines,
    nabil: nabilLines,
    nada: nadaLines,
    nadia: nadiaLines,
    omar: omarLines,
    rami: ramiLines,
    sister: ranaLines,
    reem: reemLines,
    ruba: rubaLines,
    salim: salimLines,
    samar: samarLines,
    sami: samiLines,
    suha: suhaLines,
    tala: talaLines,
    tariq: tariqLines,
    wafa: wafaLines,
    walid: walidLines,
    wardeh: wardehLines,
    yara: yaraLines,
    yousef: yousefLines,
    zaid: zaidLines
};

/** What each person says at a moment of the story: every set, in the order of the story (their `moments.ts`). */
export const MOMENTS: readonly DialogueSet[] = [
    ...adamMoments,
    ...amalMoments,
    ...ayaMoments,
    ...baselMoments,
    ...bassamMoments,
    ...bilalMoments,
    ...daliaMoments,
    ...dinaMoments,
    ...dunyaMoments,
    ...fadiMoments,
    ...fatherMoments,
    ...fouadMoments,
    ...ghadaMoments,
    ...hadiMoments,
    ...hanaMoments,
    ...hudaMoments,
    ...ibtisamMoments,
    ...jadMoments,
    ...jamalMoments,
    ...janaMoments,
    ...karimMoments,
    ...laylaMoments,
    ...leenMoments,
    ...linaMoments,
    ...majdMoments,
    ...maryamMoments,
    ...mazenMoments,
    ...motherMoments,
    ...nabilMoments,
    ...nadaMoments,
    ...nadiaMoments,
    ...omarMoments,
    ...ramiMoments,
    ...ranaMoments,
    ...reemMoments,
    ...rubaMoments,
    ...salimMoments,
    ...samarMoments,
    ...samiMoments,
    ...suhaMoments,
    ...talaMoments,
    ...tariqMoments,
    ...wafaMoments,
    ...walidMoments,
    ...wardehMoments,
    ...yaraMoments,
    ...yousefMoments,
    ...zaidMoments
];
