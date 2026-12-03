import type { PlacedTent } from "@ragtechdev/pixel-sprites";

/** The camp: Nour's family tent (plain canvas) among tents of every colour, so the blue one has to be looked for. */
export const TENTS: PlacedTent[] = [
    { config: { style: "ridge", size: 4 }, x: 4, y: 5 },
    { config: { style: "dome", size: 4, color: "blue" }, x: 12, y: 9 },
    { config: { style: "lean", size: 4, color: "red" }, x: 10, y: 2 },
    { config: { style: "dome", size: 4, color: "yellow" }, x: 16, y: 5 },
    { config: { style: "ridge", size: 4, color: "green" }, x: 2, y: 11 },
    { config: { style: "dome", size: 4, color: "orange" }, x: 8, y: 12 },
    { config: { style: "ridge", size: 4, color: "purple" }, x: 16, y: 12 },
    { config: { style: "lean", size: 4, color: "teal" }, x: 1, y: 2 }
];
