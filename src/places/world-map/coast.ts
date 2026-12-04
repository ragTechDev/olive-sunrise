import { meander, ramp, waterway, type Pool, type Raster } from "@ragtechdev/pixel-sprites";
import { PIERS, WORLD, coastBlock } from "./ground.ts";

/** The pixels a tile has on the map sheet: the kit's 8x8 size, so the buildings stay small on a big sheet. */
export const MAP_TILE = 8;
const BLOCK = 2 * MAP_TILE;

const smoothstep = (t: number) => t * t * (3 - 2 * t);

/**
 * Where the sea begins on a row of the sheet's pixels: the coast's blocks (`coastBlock`) blended into one smooth curve, with a little
 * ripple on top so the edge is never even. It is a curve in pixels, not steps of tiles; the kit then draws the shore along it (`paintShore`).
 */
export function coastX(y: number): number {
    const rows = WORLD.height / 2;
    const at = (by: number) => coastBlock(Math.min(rows - 1, Math.max(0, by))) + 1;
    const by = y / BLOCK - 0.5;
    const i = Math.floor(by);
    const t = smoothstep(by - i);
    const base = (at(i) * (1 - t) + at(i + 1) * t) * BLOCK;
    return base + Math.sin(y * 0.33) * 1.6 + Math.sin(y * 0.11 + 1) * 2.4;
}

/** Where the stream rises, in sheet pixels, and the blocks the bridge crosses it on. */
const SPRING = 8 * BLOCK;
export const BRIDGE: readonly [number, number] = [15, 16];

// The stream is a shape from the kit (`waterway`): a winding line, a width that grows downstream, and the pool it rises from.
const wander = meander(17.6 * BLOCK, [
    [9, 0.028, 0.6],
    [4, 0.083, 2]
]);
/** The stream's middle line at a pixel column: a long lazy meander, drifting down a little as it goes to the sea. */
export const streamY = (x: number): number => wander(x) + 0.024 * (x - SPRING);

/** The small pool the stream rises from: a spring at its head, as an uneven oval in sheet pixels. */
export const POOL: Pool = { x: SPRING + 24, y: wander(SPRING + 24), rx: 22, ry: 13 };

/** Half the stream's width there: a thread leaving the pool, widening as it goes and opening out into a mouth where it meets the sea. */
export function streamReach(x: number): number {
    const along = ramp(x, SPRING, SPRING + 28 * BLOCK);
    const mouth = ramp(x, coastX(streamY(x)) - 5 * BLOCK, coastX(streamY(x)));
    return (3.4 + 4.2 * along + 7 * mouth + 0.8 * Math.sin(x * 0.21)) * ramp(x, POOL.x, POOL.x + 4 * BLOCK);
}

const stream = (dry: readonly (readonly [number, number])[]) =>
    waterway({ centre: streamY, reach: streamReach, from: POOL.x, pools: [POOL], dry });
const flowing = stream([]);
const bridged = stream([[BRIDGE[0] * BLOCK, (BRIDGE[1] + 1) * BLOCK]]);

/** The stream, pixel by pixel; the bridge's blocks cross it while the way to the orchard is open. */
export const inStream = (x: number, y: number, bridge = false): boolean => (bridge ? bridged(x, y) : flowing(x, y));

/** The water, pixel by pixel: everything east of the coast curve (except the piers, which run out over it) and the stream. */
export function isSea(x: number, y: number, bridged = false): boolean {
    const by = Math.floor(y / BLOCK);
    for (const [row, from, to] of PIERS) {
        if (by === row && x >= (coastBlock(row) + from) * BLOCK && x < (coastBlock(row) + to) * BLOCK) return false;
    }
    return x >= coastX(y) || inStream(x, y, bridged);
}

/** The land picture with the sea picture laid in wherever `isSea` says: one picture, with the coast cut along the curve. */
export function laySea(source: Raster, sea: Raster, bridged = false): Raster {
    // A picture names at most 256 colours (a pixel is a byte), and a map in a big palette lists more than it shows: keep what is used.
    const used = new Set<number>([0, ...source.px]);
    const keep = [...used].sort((a, b) => a - b);
    const renumber = new Map(keep.map((v, i) => [v, i]));
    const land: Raster = {
        ...source,
        colors: keep.map((v) => source.colors[v]),
        px: Uint8Array.from(source.px, (v) => renumber.get(v) ?? 0)
    };
    const colors = [...land.colors];
    const index = new Map(colors.map((c, i) => [c, i]));
    const map = sea.colors.map((c) => {
        const found = index.get(c);
        if (found !== undefined) return found;
        colors.push(c);
        index.set(c, colors.length - 1);
        return colors.length - 1;
    });
    const px = new Uint8Array(land.px);
    for (let y = 0; y < land.height; y += 1)
        for (let x = 0; x < land.width; x += 1) if (isSea(x, y, bridged)) px[y * land.width + x] = map[sea.px[y * land.width + x]];
    return { width: land.width, height: land.height, colors, px };
}
