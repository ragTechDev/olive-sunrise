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

/** A flame's flicker: the reach of the lamp a pixel or so more or less, out of step with the next lamp. */
export const flickered = (lamp: PointLight, seconds: number): PointLight => ({
    ...lamp,
    radius: lamp.radius + Math.round(Math.sin(seconds * 9 + lamp.x) * 1.2 + Math.sin(seconds * 5.3 + lamp.y) * 0.8)
});
