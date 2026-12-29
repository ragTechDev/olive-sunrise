import { defineMap, townTileset, type PlacedTent } from "@ragtechdev/pixel-sprites";

// The backdrop of the title scene (docs/systems/title-scene.md): a corner of Tent City at sunrise, bare earth (`N`) with a beaten path (`p`)
// where the neighbours stand together, and tents behind them; no tree yet, as everywhere in the game's `ash` palette (the sign's olive sprigs are the green). Nobody walks here. Terrain is one character per 2x2-tile
// block (56x36 tiles), large enough to fill the widest window the game is fitted to; objects go on top in tile coordinates.
export const titleRows = [
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNppppppNNNNNNNNNNN",
    "NNNNNNNNNNppppppppNNNNNNNNNN",
    "NNNNNNNNNNppppppppNNNNNNNNNN",
    "NNNNNNNNNNNNppppNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNN",
    "NNNNNNNNNNNNNNNNNNNNNNNNNNNN"
] as const;

/** Where the gathering stands: the tile whose foot is the middle of the front row's feet. */
export const TITLE_SPOT = { x: 28, y: 19 } as const;

// A row of tents just behind the gathering, and more further back, so the camp goes on past the edge of any window.
const TITLE_TENTS: PlacedTent[] = [
    { config: { style: "ridge", size: 4 }, x: 20, y: 13 },
    { config: { style: "dome", size: 4, color: "blue" }, x: 26, y: 12 },
    { config: { style: "lean", size: 4, color: "red" }, x: 32, y: 13 },
    { config: { style: "dome", size: 4, color: "yellow" }, x: 39, y: 14 },
    { config: { style: "ridge", size: 4, color: "green" }, x: 13, y: 14 },
    { config: { style: "lean", size: 4, color: "teal" }, x: 9, y: 7 },
    { config: { style: "dome", size: 3, color: "pink" }, x: 23, y: 6 },
    { config: { style: "ridge", size: 4, color: "orange" }, x: 34, y: 6 },
    { config: { style: "ridge", size: 4, color: "purple" }, x: 46, y: 9 },
    { config: { style: "dome", size: 4, color: "teal" }, x: 4, y: 13 },
    { config: { style: "lean", size: 4, color: "brown" }, x: 46, y: 18 }
];

export const titleBackdrop = () => defineMap(townTileset, titleRows, [], [], TITLE_TENTS);
