// Everyone Nour can talk to, one folder each in this directory, matching `docs/characters/`: `profile.ts` (look, room, where they stand, how they idle)
// `schedule.ts` (where they are through the day) and their words in `dialogue/`: `anyday.ts` (any day) and `moments.ts` (a moment of the story). Nour herself is in
// `src/player/`. A new person is a new folder and one line in each list below.
import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PlaceId } from "../places/types.ts";
import { NOUR_NAME, playerChoice, playerLook } from "../player/index.ts";
import { t } from "../i18n/index.ts";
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
import { IDRIS } from "./idris/profile.ts";
import { HIBA } from "./hiba/profile.ts";
import { ZEINA } from "./zeina/profile.ts";
import { SALMA_LOOK } from "./salma/profile.ts";
import type { DialogueSet } from "../content/types.ts";
import type { PersonDef } from "./types.ts";
import { lines as idrisLines } from "./idris/dialogue/anyday.ts";
import { moments as idrisMoments } from "./idris/dialogue/moments.ts";
import { lines as hibaLines } from "./hiba/dialogue/anyday.ts";
import { moments as hibaMoments } from "./hiba/dialogue/moments.ts";
import { lines as zeinaLines } from "./zeina/dialogue/anyday.ts";
import { moments as zeinaMoments } from "./zeina/dialogue/moments.ts";
import { lines as adamLines } from "./adam/dialogue/anyday.ts";
import { moments as adamMoments } from "./adam/dialogue/moments.ts";
import { lines as amalLines } from "./amal/dialogue/anyday.ts";
import { moments as amalMoments } from "./amal/dialogue/moments.ts";
import { lines as ayaLines } from "./aya/dialogue/anyday.ts";
import { moments as ayaMoments } from "./aya/dialogue/moments.ts";
import { lines as baselLines } from "./basel/dialogue/anyday.ts";
import { moments as baselMoments } from "./basel/dialogue/moments.ts";
import { lines as bassamLines } from "./bassam/dialogue/anyday.ts";
import { moments as bassamMoments } from "./bassam/dialogue/moments.ts";
import { lines as bilalLines } from "./bilal/dialogue/anyday.ts";
import { moments as bilalMoments } from "./bilal/dialogue/moments.ts";
import { lines as daliaLines } from "./dalia/dialogue/anyday.ts";
import { moments as daliaMoments } from "./dalia/dialogue/moments.ts";
import { lines as dinaLines } from "./dina/dialogue/anyday.ts";
import { moments as dinaMoments } from "./dina/dialogue/moments.ts";
import { lines as dunyaLines } from "./dunya/dialogue/anyday.ts";
import { moments as dunyaMoments } from "./dunya/dialogue/moments.ts";
import { lines as fadiLines } from "./fadi/dialogue/anyday.ts";
import { moments as fadiMoments } from "./fadi/dialogue/moments.ts";
import { lines as fatherLines } from "./father/dialogue/anyday.ts";
import { moments as fatherMoments } from "./father/dialogue/moments.ts";
import { lines as fouadLines } from "./fouad/dialogue/anyday.ts";
import { moments as fouadMoments } from "./fouad/dialogue/moments.ts";
import { lines as ghadaLines } from "./ghada/dialogue/anyday.ts";
import { moments as ghadaMoments } from "./ghada/dialogue/moments.ts";
import { lines as hadiLines } from "./hadi/dialogue/anyday.ts";
import { moments as hadiMoments } from "./hadi/dialogue/moments.ts";
import { lines as hanaLines } from "./hana/dialogue/anyday.ts";
import { moments as hanaMoments } from "./hana/dialogue/moments.ts";
import { lines as hudaLines } from "./huda/dialogue/anyday.ts";
import { moments as hudaMoments } from "./huda/dialogue/moments.ts";
import { lines as ibtisamLines } from "./ibtisam/dialogue/anyday.ts";
import { moments as ibtisamMoments } from "./ibtisam/dialogue/moments.ts";
import { lines as jadLines } from "./jad/dialogue/anyday.ts";
import { moments as jadMoments } from "./jad/dialogue/moments.ts";
import { lines as jamalLines } from "./jamal/dialogue/anyday.ts";
import { moments as jamalMoments } from "./jamal/dialogue/moments.ts";
import { lines as janaLines } from "./jana/dialogue/anyday.ts";
import { moments as janaMoments } from "./jana/dialogue/moments.ts";
import { lines as karimLines } from "./karim/dialogue/anyday.ts";
import { moments as karimMoments } from "./karim/dialogue/moments.ts";
import { lines as laylaLines } from "./layla/dialogue/anyday.ts";
import { moments as laylaMoments } from "./layla/dialogue/moments.ts";
import { lines as leenLines } from "./leen/dialogue/anyday.ts";
import { moments as leenMoments } from "./leen/dialogue/moments.ts";
import { lines as linaLines } from "./lina/dialogue/anyday.ts";
import { moments as linaMoments } from "./lina/dialogue/moments.ts";
import { lines as majdLines } from "./majd/dialogue/anyday.ts";
import { moments as majdMoments } from "./majd/dialogue/moments.ts";
import { lines as maryamLines } from "./maryam/dialogue/anyday.ts";
import { moments as maryamMoments } from "./maryam/dialogue/moments.ts";
import { lines as mazenLines } from "./mazen/dialogue/anyday.ts";
import { moments as mazenMoments } from "./mazen/dialogue/moments.ts";
import { lines as motherLines } from "./mother/dialogue/anyday.ts";
import { moments as motherMoments } from "./mother/dialogue/moments.ts";
import { lines as nabilLines } from "./nabil/dialogue/anyday.ts";
import { moments as nabilMoments } from "./nabil/dialogue/moments.ts";
import { lines as nadaLines } from "./nada/dialogue/anyday.ts";
import { moments as nadaMoments } from "./nada/dialogue/moments.ts";
import { lines as nadiaLines } from "./nadia/dialogue/anyday.ts";
import { moments as nadiaMoments } from "./nadia/dialogue/moments.ts";
import { lines as omarLines } from "./omar/dialogue/anyday.ts";
import { moments as omarMoments } from "./omar/dialogue/moments.ts";
import { lines as ramiLines } from "./rami/dialogue/anyday.ts";
import { moments as ramiMoments } from "./rami/dialogue/moments.ts";
import { lines as ranaLines } from "./rana/dialogue/anyday.ts";
import { moments as ranaMoments } from "./rana/dialogue/moments.ts";
import { lines as reemLines } from "./reem/dialogue/anyday.ts";
import { moments as reemMoments } from "./reem/dialogue/moments.ts";
import { lines as rubaLines } from "./ruba/dialogue/anyday.ts";
import { moments as rubaMoments } from "./ruba/dialogue/moments.ts";
import { lines as salimLines } from "./salim/dialogue/anyday.ts";
import { moments as salimMoments } from "./salim/dialogue/moments.ts";
import { lines as samarLines } from "./samar/dialogue/anyday.ts";
import { moments as samarMoments } from "./samar/dialogue/moments.ts";
import { lines as samiLines } from "./sami/dialogue/anyday.ts";
import { moments as samiMoments } from "./sami/dialogue/moments.ts";
import { lines as suhaLines } from "./suha/dialogue/anyday.ts";
import { moments as suhaMoments } from "./suha/dialogue/moments.ts";
import { lines as talaLines } from "./tala/dialogue/anyday.ts";
import { moments as talaMoments } from "./tala/dialogue/moments.ts";
import { lines as tariqLines } from "./tariq/dialogue/anyday.ts";
import { moments as tariqMoments } from "./tariq/dialogue/moments.ts";
import { lines as wafaLines } from "./wafa/dialogue/anyday.ts";
import { moments as wafaMoments } from "./wafa/dialogue/moments.ts";
import { lines as walidLines } from "./walid/dialogue/anyday.ts";
import { moments as walidMoments } from "./walid/dialogue/moments.ts";
import { lines as wardehLines } from "./wardeh/dialogue/anyday.ts";
import { moments as wardehMoments } from "./wardeh/dialogue/moments.ts";
import { lines as yaraLines } from "./yara/dialogue/anyday.ts";
import { moments as yaraMoments } from "./yara/dialogue/moments.ts";
import { lines as yousefLines } from "./yousef/dialogue/anyday.ts";
import { moments as yousefMoments } from "./yousef/dialogue/moments.ts";
import { lines as zaidLines } from "./zaid/dialogue/anyday.ts";
import { moments as zaidMoments } from "./zaid/dialogue/moments.ts";

export type { PersonDef, Pose, Roam } from "./types.ts";
export type { Plan, Rule, Schedule } from "./schedule.ts";
export { atTheAid } from "./aid.ts";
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
    JAMAL,
    IDRIS,
    HIBA,
    ZEINA
];

export const peopleIn = (place: PlaceId): readonly PersonDef[] => PEOPLE.filter((p) => p.place === place);

/**
 * Who looks like what, by person id (`PersonDef.id`, "nour" and "salma" too): the dialogue box shows them above it. Each is read each time:
 * hers is the look the player chose, and her mother's and Lina's follow it (`family.ts`).
 */
export const LOOK_OF: Readonly<Record<string, AvatarConfig>> = Object.defineProperties(
    {
        get nour() {
            return playerLook();
        },
        salma: SALMA_LOOK
    } as Record<string, AvatarConfig>,
    Object.fromEntries(PEOPLE.map((p) => [p.id, { get: () => p.look, enumerable: true }]))
);

/** The name each speaker is shown under in English, by person id. A language gives its own (`nameOf`). */
export const NAME_OF: Readonly<Record<string, string>> = {
    nour: NOUR_NAME,
    salma: "Salma",
    ...Object.fromEntries(PEOPLE.map((p) => [p.id, p.name]))
};

/** The name to show for a speaker id, in the language in use (`src/npcs/names.<locale>.ts`) or else the English; an unknown one is shown as it is. */
export const nameOf = (speaker: string): string =>
    (speaker === "nour" ? playerChoice().name : undefined) ?? t(`npcs.names.NAMES.${speaker}`) ?? NAME_OF[speaker] ?? speaker;

/** What each person says on any day, by `PersonDef.id` (their `anyday.ts`). */
export const ANYDAY: Readonly<Record<string, readonly string[]>> = {
    adam: adamLines,
    idris: idrisLines,
    hiba: hibaLines,
    zeina: zeinaLines,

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
    ...zaidMoments,
    ...idrisMoments,
    ...hibaMoments,
    ...zeinaMoments
];
