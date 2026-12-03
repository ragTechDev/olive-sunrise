import { defineMap, townTileset } from "@ragtechdev/pixel-sprites";

/**
 * The map Huda gives is the real world, seen from above: the camp and the old house are the very maps the game plays on (`camp()` and
 * `courtyard()`), drawn at 8 pixels a tile (`toMapVariant` with `size: 8`) with all their tiles and things, and laid out on a bigger
 * sheet of scorched earth with the sea down the east side. `WORLD` is that sheet's size in tiles; `baseMap` is its ground and `seaMap`
 * the water.
 */
export const WORLD = { width: 64, height: 44 } as const;
export const baseMap = defineMap(
    townTileset,
    Array.from({ length: WORLD.height / 2 }, () => "N".repeat(WORLD.width / 2))
);
/** Water for the sea, a little bigger than the sheet's east side so only its west shore shows. */
export const SEA = { x: 50, y: -4, width: 20, height: 52 } as const;
export const seaMap = defineMap(
    townTileset,
    Array.from({ length: SEA.height / 2 }, () => "w".repeat(SEA.width / 2))
);

/**
 * A place on the big map, in tiles of the big sheet (`WORLD`). Only the open ones can be chosen; the rest are locked until the story
 * opens them.
 */
export interface MapArea {
    readonly id: "house" | "camp" | "school" | "market" | "orchard" | "shore";
    readonly name: string;
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
    readonly open: boolean;
}
export const MAP_AREAS: readonly MapArea[] = [
    { id: "house", name: "Your house", x: 3, y: 14, width: 20, height: 16, open: true },
    { id: "camp", name: "The camp", x: 30, y: 13, width: 20, height: 16, open: true },
    { id: "school", name: "The school", x: 0, y: 0, width: 20, height: 12, open: false },
    { id: "market", name: "The market", x: 22, y: 0, width: 22, height: 11, open: false },
    { id: "orchard", name: "The orchard", x: 0, y: 32, width: 28, height: 12, open: false },
    { id: "shore", name: "The shore", x: 52, y: 0, width: 12, height: 44, open: false }
];
