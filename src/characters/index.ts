// Everyone Nour can talk to, and how each of them looks. One file per person in this folder, matching `docs/characters/`.
import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PlaceId } from "../places/types.ts";
import { DALIA, DALIA_LOOK } from "./dalia.ts";
import { FATHER, FATHER_LOOK } from "./father.ts";
import { HANA, HANA_LOOK } from "./hana.ts";
import { HUDA, HUDA_LOOK } from "./huda.ts";
import { KARIM, KARIM_LOOK } from "./karim.ts";
import { LAYLA, LAYLA_LOOK } from "./layla.ts";
import { LINA, LINA_LOOK } from "./lina.ts";
import { MARYAM, MARYAM_LOOK } from "./maryam.ts";
import { MOTHER, MOTHER_LOOK } from "./mother.ts";
import { NOUR_LOOK } from "./nour.ts";
import { OMAR, OMAR_LOOK } from "./omar.ts";
import { RAMI, RAMI_LOOK } from "./rami.ts";
import { RANA, RANA_LOOK } from "./rana.ts";
import { SALMA_LOOK } from "./salma.ts";
import { SAMI, SAMI_LOOK } from "./sami.ts";
import { TALA, TALA_LOOK } from "./tala.ts";
import { YARA, YARA_LOOK } from "./yara.ts";
import { YOUSEF, YOUSEF_LOOK } from "./yousef.ts";
import { AMAL, AMAL_LOOK } from "./amal.ts";
import { AYA, AYA_LOOK } from "./aya.ts";
import { ZAID, ZAID_LOOK } from "./zaid.ts";
import { NADA, NADA_LOOK } from "./nada.ts";
import { HADI, HADI_LOOK } from "./hadi.ts";
import { GHADA, GHADA_LOOK } from "./ghada.ts";
import { BASSAM, BASSAM_LOOK } from "./bassam.ts";
import { BASEL, BASEL_LOOK } from "./basel.ts";
import { REEM, REEM_LOOK } from "./reem.ts";
import { JAD, JAD_LOOK } from "./jad.ts";
import { SALIM, SALIM_LOOK } from "./salim.ts";
import { SUHA, SUHA_LOOK } from "./suha.ts";
import { TARIQ, TARIQ_LOOK } from "./tariq.ts";
import { NADIA, NADIA_LOOK } from "./nadia.ts";
import { DINA, DINA_LOOK } from "./dina.ts";
import { FADI, FADI_LOOK } from "./fadi.ts";
import { WARDEH, WARDEH_LOOK } from "./wardeh.ts";
import { WALID, WALID_LOOK } from "./walid.ts";
import { RUBA, RUBA_LOOK } from "./ruba.ts";
import { ADAM, ADAM_LOOK } from "./adam.ts";
import { LEEN, LEEN_LOOK } from "./leen.ts";
import { IBTISAM, IBTISAM_LOOK } from "./ibtisam.ts";
import { MAZEN, MAZEN_LOOK } from "./mazen.ts";
import { WAFA, WAFA_LOOK } from "./wafa.ts";
import { NABIL, NABIL_LOOK } from "./nabil.ts";
import { BILAL, BILAL_LOOK } from "./bilal.ts";
import { JANA, JANA_LOOK } from "./jana.ts";
import { MAJD, MAJD_LOOK } from "./majd.ts";
import { SAMAR, SAMAR_LOOK } from "./samar.ts";
import { DUNYA, DUNYA_LOOK } from "./dunya.ts";
import { FOUAD, FOUAD_LOOK } from "./fouad.ts";
import { JAMAL, JAMAL_LOOK } from "./jamal.ts";
import type { PersonDef } from "./types.ts";

export type { PersonDef, Pose, Roam } from "./types.ts";
export { NOUR_LOOK } from "./nour.ts";
export { SALMA_LOOK } from "./salma.ts";
export { STATESMEN } from "./statesmen.ts";

/** The family in the tent, Huda in the blue one and the neighbours in the camp. Names and words are placeholders. */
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
    Mother: MOTHER_LOOK,
    Father: FATHER_LOOK,
    Lina: LINA_LOOK,
    Rana: RANA_LOOK,
    Huda: HUDA_LOOK,
    Dalia: DALIA_LOOK,
    Rami: RAMI_LOOK,
    Yousef: YOUSEF_LOOK,
    Layla: LAYLA_LOOK,
    Sami: SAMI_LOOK,
    Maryam: MARYAM_LOOK,
    Omar: OMAR_LOOK,
    Tala: TALA_LOOK,
    Yara: YARA_LOOK,
    Karim: KARIM_LOOK,
    Hana: HANA_LOOK,
    Amal: AMAL_LOOK,
    Aya: AYA_LOOK,
    Zaid: ZAID_LOOK,
    Nada: NADA_LOOK,
    Hadi: HADI_LOOK,
    Ghada: GHADA_LOOK,
    Bassam: BASSAM_LOOK,
    Basel: BASEL_LOOK,
    Reem: REEM_LOOK,
    Jad: JAD_LOOK,
    Salim: SALIM_LOOK,
    Suha: SUHA_LOOK,
    Tariq: TARIQ_LOOK,
    Nadia: NADIA_LOOK,
    Dina: DINA_LOOK,
    Fadi: FADI_LOOK,
    "Teta Wardeh": WARDEH_LOOK,
    Walid: WALID_LOOK,
    Ruba: RUBA_LOOK,
    Adam: ADAM_LOOK,
    Leen: LEEN_LOOK,
    Ibtisam: IBTISAM_LOOK,
    Mazen: MAZEN_LOOK,
    Wafa: WAFA_LOOK,
    Nabil: NABIL_LOOK,
    Bilal: BILAL_LOOK,
    Jana: JANA_LOOK,
    Majd: MAJD_LOOK,
    Samar: SAMAR_LOOK,
    Dunya: DUNYA_LOOK,
    Fouad: FOUAD_LOOK,
    Jamal: JAMAL_LOOK
};
