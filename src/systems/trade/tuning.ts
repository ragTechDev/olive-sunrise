// Numbers only: the tuning for this part of the game. The words are in `text.ts`, the rules in `rules.ts`.

/** Stamina a flatbread gives, in percent of full. */
export const BREAD_STAMINA = 40;
/** Scraps (copper or tin) Maryam wants for a flatbread. */
export const MARYAM_PRICE = 2;
/** Digital coins Mazen pays for a piece of copper. */
export const MAZEN_PAYS = 2;

/**
 * What the rubble gives, by the number of the pile cleared (the first is 1): every pile gives something. The third gives the book alone
 * (the story's find), so it has no scrap with it.
 */
export const SCRAP_DROPS: readonly (string | undefined)[] = [
    "tin-scrap",
    "copper-scrap",
    undefined, // the third pile, in the doorway: the book
    "copper-scrap",
    "tin-scrap",
    undefined // the last heap inside: her laptop
];
