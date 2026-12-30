import { defineMap, townTileset, type PlacedTent } from "@ragtechdev/pixel-sprites";

// The backdrop of the title scene (docs/systems/title-scene.md): a corner of Tent City at sunrise, bare earth (`N`) with a beaten path (`p`)
// where the neighbours stand together, and tents behind them; no tree yet, as everywhere in the game's `ash` palette (the sign's olive sprigs are the green). Nobody walks here. Terrain is one character per 2x2-tile
// block (80x36 tiles), with more of the camp to the left of the gathering than to its right, so a wide window (the gathering right of the middle,
// up to a 32:9 screen) is filled by it; a wider one carries the ground on past the edge (`src/render/title.ts`). Objects go on top in tile
// coordinates.
export const titleRows = [
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNppppppNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNppppppppNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNppppppppNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNppppNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN"
] as const;

/** Where the gathering stands: the tile whose foot is the middle of the front row's feet. */
export const TITLE_SPOT = { x: 44, y: 19 } as const;

// A row of tents just behind the gathering, and more further back, so the camp goes on past the edge of any window.
const TITLE_TENTS: PlacedTent[] = [
    { config: { style: "ridge", size: 4 }, x: 36, y: 13 },
    { config: { style: "dome", size: 4, color: "blue" }, x: 42, y: 12 },
    { config: { style: "lean", size: 4, color: "red" }, x: 48, y: 13 },
    { config: { style: "dome", size: 4, color: "yellow" }, x: 55, y: 14 },
    { config: { style: "ridge", size: 4, color: "green" }, x: 29, y: 14 },
    { config: { style: "lean", size: 4, color: "teal" }, x: 25, y: 7 },
    { config: { style: "dome", size: 3, color: "pink" }, x: 39, y: 6 },
    { config: { style: "ridge", size: 4, color: "orange" }, x: 50, y: 6 },
    { config: { style: "ridge", size: 4, color: "purple" }, x: 62, y: 9 },
    { config: { style: "dome", size: 4, color: "teal" }, x: 20, y: 13 },
    { config: { style: "lean", size: 4, color: "brown" }, x: 62, y: 18 },
    { config: { style: "ridge", size: 4, color: "blue" }, x: 6, y: 11 },
    { config: { style: "dome", size: 3, color: "orange" }, x: 2, y: 20 },
    { config: { style: "ridge", size: 4, color: "brown" }, x: 70, y: 12 }
];

export const titleBackdrop = () => defineMap(townTileset, titleRows, [], [], TITLE_TENTS);
