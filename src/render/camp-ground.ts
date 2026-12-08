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
    /** Undefined until `warmCampGround`; then whether the other pictures are still being made. */
    warming?: boolean;
    /** The far left of the work on each band of rows, once worked out. */
    lefts?: number[];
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

/** How many rows of the picture are worked on at once, and how many rows round them the shore and the glints look at (`paintShore`'s reach and `glisten`'s swing, and some over). */
const BAND = 32;
const PAD = 14;
/** The far left of the shore's work on each band: left of it, on every picture of the loop, the land is untouched by the sea. */
const leftOf = (p: Prepared, band: number): number => {
    const from = Math.max(0, band * BAND - PAD);
    const to = Math.min(p.land.height - 1, (band + 1) * BAND + PAD);
    let left = Infinity;
    for (let f = 0; f < FRAMES; f += 1) {
        const edge = waterEdge(f / FPS);
        for (let y = from; y <= to; y += 1) left = Math.min(left, edge(y));
    }
    return Math.max(0, Math.floor(left) - PAD - 6);
};

/**
 * One picture of the loop: the sea laid in east of the waterline as the tide has it, the kit's shore drawn along it, and the sea glistening.
 * Only the strip of each band of rows that the sea can reach is worked on (the rest is the land as it is), which gives the very same picture in a
 * third of the time: the shore and the glints depend only on the pixels round them.
 */
function frameOf(p: Prepared, frame: number): Raster {
    const { land, colors, to, sea } = p;
    const { width, height } = land;
    const edgeAt = waterEdge(frame / FPS);
    const edge = Array.from({ length: height }, (_, y) => edgeAt(y));
    const shore = shoreColors(THEME);
    const px = new Uint8Array(land.px);
    const palette = [...colors];
    const index = new Map(palette.map((c, i) => [c, i]));
    p.lefts ??= Array.from({ length: Math.ceil(height / BAND) }, (_, band) => leftOf(p, band));
    for (let band = 0; band * BAND < height; band += 1) {
        const left = p.lefts[band];
        const from = Math.max(0, band * BAND - PAD);
        const rowTo = Math.min(height, (band + 1) * BAND + PAD);
        const w = width - left;
        const strip = new Uint8Array(w * (rowTo - from));
        for (let y = from; y < rowTo; y += 1) {
            const sea0 = Math.max(0, Math.floor(edge[y]));
            for (let x = left; x < width; x += 1) {
                strip[(y - from) * w + (x - left)] = x >= sea0 ? to[sea.px[y * width + x]] : land.px[y * width + x];
            }
        }
        const isWater = (x: number, y: number) => x + left >= (edge[y + from] ?? Infinity);
        const laid = paintShore({ width: w, height: rowTo - from, colors, px: strip }, isWater, shore, { reach: 9, wet: 3 });
        const done = glisten(laid, isWater, shore, { frame, frames: FRAMES, swing: 4, sparkle: 0.02 });
        // The band's own palette is joined to the picture's, then its rows (not the padding) are copied in.
        const map = done.colors.map((c) => {
            const found = index.get(c);
            if (found !== undefined) return found;
            palette.push(c);
            index.set(c, palette.length - 1);
            return palette.length - 1;
        });
        for (let y = band * BAND; y < Math.min(height, (band + 1) * BAND); y += 1) {
            for (let x = left; x < width; x += 1) px[y * width + x] = map[done.px[(y - from) * w + (x - left)]];
        }
    }
    return { width, height, colors: palette, px };
}

/** Turns a picture into a canvas now (in a browser), which takes long enough to be seen if it is left to the first time the picture is drawn. */
const ready = (frame: Raster) => {
    if (typeof document !== "undefined" || typeof OffscreenCanvas !== "undefined") paintRaster(frame);
    return frame;
};

/**
 * Gets the camp's ground ready while the game loads: the first picture of the tide at once, so the game can show itself, and the other fifteen
 * one at a time in the background, between the browser's other work (one takes longer than a frame, so all at once during the opening pan
 * they made it jerk, and all before the first paint they made the page slow to appear). `campWarming` says whether they are still being made.
 */
export function warmCampGround(map: TileMap) {
    const p = prepare(map);
    if (p.warming !== undefined) return;
    p.frames[0] ??= ready(frameOf(p, 0));
    p.warming = true;
    waiting.delete(map);
    const next = () => {
        const f = p.frames.findIndex((frame) => frame === undefined);
        if (f < 0) {
            p.warming = false;
            return;
        }
        p.frames[f] = ready(frameOf(p, f));
        const timer = setTimeout(next, 0);
        (timer as { unref?: () => void }).unref?.();
    };
    const timer = setTimeout(next, 0);
    (timer as { unref?: () => void }).unref?.();
}

/** Whether the camp's ground is still being made (after `warmCampGround`, until every picture of the tide is there). */
export const campWarming = (map: TileMap): boolean => waiting.has(map) || prepared.get(map)?.warming === true;

const waiting = new WeakSet<TileMap>();
/** Says the camp's ground is about to be made (by `warmCampGround`, a moment later), so the opening waits for it from the start. */
export const holdCampGround = (map: TileMap) => void waiting.add(map);

/**
 * The camp's ground at a moment (`time`, in seconds, as the runtime counts them), as one picture: the land, the sea laid in east of a smooth coast whose waterline
 * comes in and goes out, the shore along it (`paintShore`) and the sea glistening (`tideCoast`, `glisten`). Everything that stands is drawn over it.
 * While the loop is still being made, the latest picture before this moment that is ready is shown (the first picture is made when it is first asked for).
 */
export function campGround(map: TileMap, time = 0): Raster {
    const p = prepare(map);
    p.frames[0] ??= frameOf(p, 0);
    const frame = Math.floor(time * FPS) % FRAMES;
    for (let f = frame; f >= 0; f -= 1) {
        const made = p.frames[f];
        if (made) return made;
    }
    return p.frames[0];
}
