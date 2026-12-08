// Everyone Nour can talk to, one folder each in this directory, matching `docs/characters/`: `profile.ts` (look, room, where they stand, how they idle)
// and `schedule.ts` (where they are through the day). What they say is in `src/content/npcs/<id>/`. Nour herself is in `src/player/`.
// A new person is a new folder and one line in each list below.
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
import type { PersonDef } from "./types.ts";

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
