// What every neighbour says, one folder each in this directory: `anyday.ts` (any day) and `moments.ts` (a moment of the story). A new person is a
// new folder and one line in each list below; `src/story/dialogue.ts` picks what applies. Keys are `PersonDef.id` (Rana's is "sister").
import type { DialogueSet } from "../types.ts";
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

/** What each person says on any day, by `PersonDef.id`. */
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

/** What each person says at a moment of the story: every set, in the order of the story. */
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
