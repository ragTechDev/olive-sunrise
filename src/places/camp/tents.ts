import type { PlacedTent } from "@ragtechdev/pixel-sprites";

/** Tent City: Nour's family tent (plain canvas) among tents of every colour, so the blue one has to be looked for. */
export const TENTS: PlacedTent[] = [
    { config: { style: "ridge", size: 4 }, x: 4, y: 5 },
    { config: { style: "dome", size: 4, color: "blue" }, x: 12, y: 9 },
    { config: { style: "lean", size: 4, color: "red" }, x: 10, y: 2 },
    { config: { style: "dome", size: 4, color: "yellow" }, x: 16, y: 5 },
    { config: { style: "ridge", size: 4, color: "green" }, x: 2, y: 11 },
    { config: { style: "dome", size: 4, color: "orange" }, x: 8, y: 12 },
    { config: { style: "ridge", size: 4, color: "purple" }, x: 16, y: 12 },
    { config: { style: "lean", size: 4, color: "teal" }, x: 1, y: 2 },
    // Tent City east of the first tents, between the beach road and the north edge.
    { config: { style: "lean", size: 4, color: "brown" }, x: 27, y: 1 },
    { config: { style: "dome", size: 3, color: "pink" }, x: 31, y: 1 },
    { config: { style: "ridge", size: 4, color: "grey" }, x: 29, y: 5 },
    { config: { style: "ridge", size: 3, color: "purple" }, x: 22, y: 13 },
    // ...and south of them, down the road to the beach.
    { config: { style: "lean", size: 4, color: "orange" }, x: 1, y: 17 },
    { config: { style: "dome", size: 4, color: "teal" }, x: 6, y: 20 },
    { config: { style: "ridge", size: 4, color: "yellow" }, x: 13, y: 17 },
    { config: { style: "dome", size: 3, color: "green" }, x: 11, y: 24 },
    { config: { style: "lean", size: 4, color: "pink" }, x: 15, y: 22 },
    { config: { style: "ridge", size: 3, color: "brown" }, x: 8, y: 27 },
    { config: { style: "dome", size: 4, color: "red" }, x: 1, y: 29 },
    { config: { style: "ridge", size: 4, color: "purple" }, x: 15, y: 28 },
    // The medical tent, south-west of the give-out, among the olives: white and plain, so it can be told from the others.
    { config: { style: "ridge", size: 4, color: "white" }, x: 19, y: 26 },
    // The classroom: a long tent, bigger than any other, with a board and benches outside.
    { config: { style: "ridge", size: 5, color: "green" }, x: 21, y: 1 },
    // The humanitarian tent: white and large, with its supplies stacked beside it.
    { config: { style: "dome", size: 5, color: "white" }, x: 22, y: 18 }
];

/** The classroom tent and the humanitarian tent (exteriors only for now). */
export const CLASSROOM = { x: 21, y: 1 } as const;
export const HUMANITARIAN = { x: 22, y: 18 } as const;
/** The medical tent: a doctor and two nurses, and a cot for anyone carried in. */
export const MEDICAL = { x: 19, y: 26 } as const;
