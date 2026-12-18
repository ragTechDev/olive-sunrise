/** The cot by the wall in the medical tent, where neighbours lay Nour when she passes out, and where she stands up the next morning (pixels). */
export const COT_WAKE = { x: 96, y: 60 } as const;
/** Where the doctor and the two nurses stand in the medical tent, in tiles. */
export const STAFF = {
    idris: { x: 3, y: 4, facing: "up" },
    hiba: { x: 5, y: 4, facing: "right" },
    zeina: { x: 2, y: 3, facing: "left" }
} as const;
