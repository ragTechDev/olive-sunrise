// Where things can stand and walk, and going from one place to another. Matches `docs/world/places/`.
import { createCamera, createMover, isOpen, type Direction } from "@ragtechdev/pixel-engine";
import { buildTent, OBJECT_FOOT, TILE_SIZE, type Box, type TileMap } from "@ragtechdev/pixel-sprites";
import { BED, DOORS, ROOM, ROOM_ENTRY, type PlaceId } from "../places/index.ts";
import { blocker, overlap } from "./constants.ts";
import { mapSize, type Runtime } from "./runtime.ts";
import type { Mob } from "./types.ts";
import { queryCell } from "@ragtechdev/pixel-sprites";

/** The people in the room Nour is in (the father only once he has come in). */
export const here = (rt: Runtime) => rt.mobs.filter((m) => m.def.place === rt.place && (m !== rt.father || rt.story.fatherIn));
export const inside = (p: PlaceId) => p === "tent" || p === "blue";

/** Inside a tent Nour stays between the tarp walls, and leaves only through the gap in the near wall. */
const inRoom = (rt: Runtime, box: Box) => {
    if (!inside(rt.place)) return true;
    const gap = box.x >= ROOM.gapFrom && box.x + box.width <= ROOM.gapTo;
    return (
        box.x >= ROOM.side &&
        box.x + box.width <= ROOM.width - ROOM.side &&
        box.y >= ROOM.wall - 2 &&
        box.y + box.height <= (gap ? ROOM.height + 4 : ROOM.height - 9)
    );
};
/**
 * What a tent is made of for someone who walks: the kit blocks only its front, so a walker can go behind it and be covered by it. Here nobody
 * walks on a tent, whatever their size: the whole of what is drawn above the front blocks too, row by row (so the corners of the roof, where
 * the picture is clear, stay open), except for the doorway, which the kit keeps for walking in.
 */
const bodies = new WeakMap<TileMap, Box[]>();
export const tentBodies = (map: TileMap): Box[] => {
    const found = bodies.get(map);
    if (found) return found;
    const boxes: Box[] = [];
    for (const tent of map.tents) {
        const raster = buildTent(tent.config);
        const left = tent.x * TILE_SIZE;
        const top = tent.y * TILE_SIZE;
        let run: { x0: number; x1: number; from: number } | undefined;
        const flush = (to: number) => {
            if (run) boxes.push({ x: left + run.x0, y: top + run.from, width: run.x1 - run.x0, height: to - run.from });
            run = undefined;
        };
        const rows = raster.height - OBJECT_FOOT;
        for (let row = 0; row < rows; row += 1) {
            let x0 = Infinity;
            let x1 = -Infinity;
            for (let x = 0; x < raster.width; x += 1) {
                if (raster.px[row * raster.width + x] === 0) continue;
                x0 = Math.min(x0, x);
                x1 = Math.max(x1, x + 1);
            }
            if (run && (x0 !== run.x0 || x1 !== run.x1)) flush(row);
            if (!run && x0 !== Infinity) run = { x0, x1, from: row };
        }
        flush(rows);
    }
    bodies.set(map, boxes);
    return boxes;
};

export const open = (rt: Runtime, box: Box, except?: Mob) =>
    isOpen(rt.map, box, [
        ...tentBodies(rt.map),
        ...here(rt)
            .filter((m) => m !== except)
            .map(blocker)
    ]) && inRoom(rt, box);
/** Nour cannot walk across the family's bed. */
export const heroOpen = (rt: Runtime, box: Box) => open(rt, box) && !(rt.place === "tent" && overlap(box, BED));
export const canEnter = (rt: Runtime, tx: number, ty: number) =>
    heroOpen(rt, { x: tx * TILE_SIZE + 3, y: ty * TILE_SIZE + 12, width: 10, height: 4 });

export const follow = (rt: Runtime) => rt.camera.follow(rt.hero.x + TILE_SIZE / 2, rt.hero.y + TILE_SIZE / 2);

export const setMap = (rt: Runtime, next: TileMap) => {
    rt.map = next;
    rt.maps[rt.place] = next;
};

/** Goes to another room, at a pixel position and facing a way. */
export const go = (rt: Runtime, to: PlaceId, x: number, y: number, facing: Direction) => {
    rt.place = to;
    rt.map = rt.maps[to];
    rt.hero = createMover({ x, y, facing, assist: 3 });
    rt.camera = createCamera(rt.view, mapSize(rt.map));
    follow(rt);
};

/** Fades out, then makes the move. */
export const travel = (rt: Runtime, action: () => void) => void rt.transition.start(action);

/** Doors: into a tent from the camp, and out of it through the gap in its near wall. */
export function checkDoors(rt: Runtime) {
    const { place, map, hero } = rt;
    if (rt.transition.leaving) return; // already on her way
    if (place === "camp") {
        // The foot of a tent's doorway (the kit's `door` cell) is the way in.
        const cell = queryCell(map, Math.floor((hero.x + TILE_SIZE / 2) / TILE_SIZE), Math.floor((hero.y + TILE_SIZE - 2) / TILE_SIZE));
        const door = cell?.door && cell.tent ? DOORS.find((d) => d.tent.x === cell.tent!.x && d.tent.y === cell.tent!.y) : undefined;
        if (door) travel(rt, () => go(rt, door.to, ROOM_ENTRY.x, ROOM_ENTRY.y, "up"));
    } else if (inside(place) && hero.feet.y + hero.feet.height >= ROOM.height - 1) {
        const door = DOORS.find((d) => d.to === place)!;
        travel(rt, () => go(rt, "camp", door.tile.x * TILE_SIZE, (door.tile.y + 1) * TILE_SIZE, "down"));
    }
}
