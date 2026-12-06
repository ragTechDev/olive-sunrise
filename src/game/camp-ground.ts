import {
    defineMap,
    glisten,
    mapDrawables,
    paintShore,
    shoreColors,
    softenGround,
    tideCoast,
    townTileset,
    type Raster,
    type TileMap
} from "@ragtechdev/pixel-sprites";
import { paintRaster } from "@ragtechdev/pixel-sprites/canvas";
import { camp, campRows, THEME } from "../places/index.ts";

/** A terrain block is 2x2 tiles of 16 pixels. */
const BLOCK = 32;

const smoothstep = (t: number) => t * t * (3 - 2 * t);

/** The kind of ground each terrain character is, for rounding the boundaries between them: earth and rubble, the beaten path, the beach. */
const KIND: Readonly<Record<string, number>> = { N: 0, Q: 0, p: 1, a: 2 };
/** How high each kind lies: the path is worn into the earth, the beach lies lowest, as sand does. */
const RANKS: readonly number[] = [1, 0, 2];

/** The first sea block on each row of terrain, or the row's width where there is none. */
const seaStart = (rows: readonly string[]): number[] => rows.map((r) => (r.includes("w") ? r.indexOf("w") : r.length));

/**
 * The coast as a curve in pixels, not steps of blocks: the sea's first block on each row blended into its neighbours' with a smoothstep, and a
 * little ripple on top so it is never even. It is held a few pixels out so Nour never wades further than the shallows into water that blocks her.
 */
export function coastCurve(rows: readonly string[]): (y: number) => number {
    const starts = seaStart(rows);
    const last = starts.length - 1;
    const at = (by: number) => starts[Math.min(last, Math.max(0, by))];
    const blended = (y: number) => {
        const by = y / BLOCK - 0.5;
        const i = Math.floor(by);
        const t = smoothstep(by - i);
        return (at(i) * (1 - t) + at(i + 1) * t) * BLOCK;
    };
    // Averaged over a couple of blocks' height, so one-block steps in the rows become long, easy bends and not points.
    return (y) => {
        let sum = 0;
        for (let d = -40; d <= 40; d += 4) sum += blended(y + d);
        return sum / 21 + 5 + Math.sin(y * 0.17) * 1.6 + Math.sin(y * 0.053 + 1) * 3;
    };
}

const TIDE = { frames: 16, swing: 4, wavelength: 56 };
const shore = coastCurve(campRows);
const edges: ((y: number) => number)[] = [];

/** Where the sea's edge is (x, in pixels, for a row y) at a moment (`time`, in seconds): the same curve the picture is drawn along, so people can walk up to the water. */
export function waterEdge(time: number): (y: number) => number {
    const frame = Math.floor(time * 4) % 16;
    return (edges[frame] ??= tideCoast(shore, frame, TIDE));
}

/** The pictures of one loop of the tide, and how many a second are shown: the sea comes in and goes out, and glistens, about every four seconds. */
const FRAMES = 16;
const FPS = 4;

interface Prepared {
    readonly rows: readonly string[];
    readonly land: Raster;
    readonly colors: string[];
    readonly to: number[];
    readonly sea: Raster;
    readonly coast: (y: number) => number;
    readonly frames: (Raster | undefined)[];
}
const prepared = new WeakMap<TileMap, Prepared>();

/** The land (the sand running on under the sea) with the boundaries between earth, path and sand rounded and rimmed (`softenGround`), made once for each map. */
function prepare(map: TileMap): Prepared {
    const kept = prepared.get(map);
    if (kept) return kept;
    const rows = campRows;
    const landRows = rows.map((r) => r.replaceAll("w", "a"));
    const kindOf = (x: number, y: number): number => KIND[landRows[Math.floor(y / BLOCK)]?.[Math.floor(x / BLOCK)] ?? ""] ?? -1;
    // The ground alone: the terrain and what lies flat on it, without the tents and things that stand (they are drawn over it, sorted).
    const build = (m: TileMap): Raster => mapDrawables(m, THEME, undefined, { edges: "soft" }).ground;
    const land = softenGround(build(camp(landRows)), build(defineMap(townTileset, landRows, [])), kindOf, RANKS, {
        maxColors: 230,
        radius: 14,
        wander: 0.1,
        rim: 0.35
    });
    const sea = build(
        defineMap(
            townTileset,
            rows.map((r) => "w".repeat(r.length)),
            []
        )
    );
    // The sea's colours join the land's palette.
    const colors = [...land.colors];
    const index = new Map(colors.map((c, i) => [c, i]));
    const to = sea.colors.map((c) => {
        const found = index.get(c);
        if (found !== undefined) return found;
        colors.push(c);
        index.set(c, colors.length - 1);
        return colors.length - 1;
    });
    const made: Prepared = { rows, land, colors, to, sea, coast: coastCurve(rows), frames: new Array(FRAMES).fill(undefined) };
    prepared.set(map, made);
    return made;
}

/** One picture of the loop: the sea laid in east of the waterline as the tide has it, the kit's shore drawn along it, and the sea glistening. */
function frameOf(p: Prepared, frame: number): Raster {
    const { land, colors, to, sea } = p;
    const edgeAt = waterEdge(frame / FPS);
    const edge = Array.from({ length: land.height }, (_, y) => edgeAt(y));
    const px = new Uint8Array(land.px);
    for (let y = 0; y < land.height; y += 1) {
        for (let x = Math.max(0, Math.floor(edge[y])); x < land.width; x += 1) px[y * land.width + x] = to[sea.px[y * land.width + x]];
    }
    const isWater = (x: number, y: number) => x >= (edge[y] ?? Infinity);
    const shore = shoreColors(THEME);
    const laid = paintShore({ width: land.width, height: land.height, colors, px }, isWater, shore, { reach: 9, wet: 3 });
    return glisten(laid, isWater, shore, { frame, frames: FRAMES, swing: 4, sparkle: 0.02 });
}

/**
 * The camp's ground at a moment (`time`, in seconds, as the runtime counts them), as one picture: the land, the sea laid in east of a smooth coast whose waterline
 * comes in and goes out, the shore along it (`paintShore`) and the sea glistening (`tideCoast`, `glisten`). Everything that stands is drawn over it.
 * The whole loop is made the first time the ground is asked for (about a second), so no frame of a slow pan waits for one: building one takes
 * longer than a frame, and in the background it made the opening shot jerk.
 */
/** Makes every picture of the loop now, while the game loads, not while it plays. */
export function warmCampGround(map: TileMap) {
    const p = prepare(map);
    for (let f = 0; f < FRAMES; f += 1) {
        const frame = (p.frames[f] ??= frameOf(p, f));
        // In a browser each picture is also turned into a canvas now, which is slow enough to be seen the first time one is drawn.
        if (typeof document !== "undefined" || typeof OffscreenCanvas !== "undefined") paintRaster(frame);
    }
}

export function campGround(map: TileMap, time = 0): Raster {
    const p = prepare(map);
    const frame = Math.floor(time * FPS) % FRAMES;
    return (p.frames[frame] ??= frameOf(p, frame));
}
