// The light inside a tent: every indoor place has a lantern, which lights the room, throws the shadows and is all the light there is at
// night. Drawing is in `draw.ts`; the pictures come from the kit's point lights.
import { burningObjects, TILE_SIZE, type PointLight, type TileMap } from "@ragtechdev/pixel-sprites";

/** How far a lantern lights a tent, in pixels (a tent is 128 wide). */
export const LANTERN_REACH = 92;
/** How high the flame hangs above the floor, which sets how long the shadows are. */
export const LANTERN_HEIGHT = 30;

/** The lamps of a place: one for each lantern or stove in its map, the flame a little above and in the middle of its tile. */
export function lampsOf(map: TileMap): PointLight[] {
    return burningObjects(map).map((o) => ({
        x: o.x * TILE_SIZE + TILE_SIZE / 2,
        y: o.y * TILE_SIZE + TILE_SIZE / 2,
        height: LANTERN_HEIGHT,
        radius: LANTERN_REACH
    }));
}

/**
 * How dark a room is where no lamp reaches, from the hour: faint by day, strong at night, and never so dark that the way cannot be seen.
 * Snapped to a few steps so the dark that is drawn is reused.
 */
export function ambientAt(hour: number): number {
    const dusk = Math.max(0, Math.min(1, (hour - 16) / 3));
    const dawn = Math.max(0, Math.min(1, 7 - hour)) * 0.5;
    const night = Math.max(dusk, dawn);
    return Math.round((0.14 + 0.56 * night) * 25) / 25;
}

/** How fast the flame flickers, as a share of its first pace: lower is slower and calmer. */
const PACE = 0.45;

/**
 * A flame's flicker: the flame itself wanders a pixel or so about its wick and bobs up and down, so the shadows it throws sway, and its
 * reach and brightness waver with it, in steps, so it looks drawn on a few frames and not smoothly animated. A few waves of different speeds, out of step with the next lamp, so it never settles into a rhythm.
 */
/** The flame moves in jumps, like a sprite animated on a few frames: this many a second, and by whole pixels. */
const FRAMES = 6;
const frameOf = (seconds: number) => Math.floor(seconds * FRAMES) / FRAMES;

export const flickered = (lamp: PointLight, seconds: number): PointLight => {
    const t = frameOf(seconds) * PACE;
    const wave = (speed: number, phase: number) => Math.sin(t * speed + phase);
    return {
        ...lamp,
        x: lamp.x + Math.round(wave(7.3, lamp.x) * 0.9 + wave(13.1, lamp.y * 2) * 0.5 + wave(2.9, lamp.x + lamp.y) * 0.6),
        y: lamp.y + Math.round(wave(8.9, lamp.y) * 0.6 + wave(15.7, lamp.x) * 0.3 + wave(3.7, lamp.y * 3) * 0.4),
        height: lamp.height + Math.round(wave(9.7, lamp.x * 2) * 1.6 + wave(5.3, lamp.y) * 1.2),
        radius: lamp.radius + Math.round(wave(9, lamp.x) * 1.8 + wave(5.3, lamp.y) * 1.2 + wave(17, lamp.x + lamp.y) * 0.8)
    };
};

/** How bright a flame burns now, about 1: it dips and flares as it flickers. */
export const flameLevel = (lamp: PointLight, seconds: number): number =>
    1 +
    Math.sin(seconds * PACE * 11 + lamp.x) * 0.05 +
    Math.sin(seconds * PACE * 6.1 + lamp.y) * 0.04 +
    Math.sin(seconds * PACE * 19 + lamp.x * lamp.y) * 0.02;
