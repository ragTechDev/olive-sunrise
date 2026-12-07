/** The family's bed in the tent (the double mattress), in pixels: Nour cannot walk across it. */
export const BED = { x: 16, y: 48, width: 32, height: 32 } as const;

/** Nour's own mattress, by the lantern, in pixels. */
export const NOUR_BED = { x: 112, y: 32, width: 16, height: 32 } as const;

/** The father's walk, in pixels of the tent: in through the gap, across to Nour's mother and up to her, where he stops facing her. */
export const FATHER_STARTS: { x: number; y: number } = { x: 56, y: 6 * 16 };
export const FATHER_PATH: readonly { readonly x: number; readonly y: number }[] = [
    { x: 56, y: 4 * 16 + 4 },
    { x: 48, y: 4 * 16 + 4 },
    { x: 48, y: 3 * 16 + 2 }
];
