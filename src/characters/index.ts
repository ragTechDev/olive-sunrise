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
    HANA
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
    Hana: HANA_LOOK
};
