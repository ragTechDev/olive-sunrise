// Where things can stand and walk, and going from one place to another. Matches `docs/world/places/`.
import { createCamera, createMover, isOpen, type Direction } from "@ragtechdev/pixel-engine";
import { OBJECT_FOOT, tentBox, TILE_SIZE, type Box, type TileMap } from "@ragtechdev/pixel-sprites";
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
 * Where someone standing is hidden by a tent. The kit blocks only a tent's front, so a walker can go behind a tent, under its roof; the
 * game hides them there (nobody is drawn running on a roof, and a head never shows over the apex). It is the tent's box above its front.
 */
const behind = new WeakMap<TileMap, Box[]>();
const tentBacks = (map: TileMap): Box[] => {
    let boxes = behind.get(map);
    if (!boxes) {
        boxes = map.tents.map((t) => {
            const size = tentBox(t.config);
            return { x: t.x * TILE_SIZE, y: t.y * TILE_SIZE, width: size.width * TILE_SIZE, height: size.height * TILE_SIZE - OBJECT_FOOT };
        });
        behind.set(map, boxes);
    }
    return boxes;
};
/** Whether someone whose feet are at `feet` is behind a tent of the map, and so out of sight. */
export const hiddenByTent = (map: TileMap, feet: Box): boolean => tentBacks(map).some((b) => overlap(feet, b));

export const open = (rt: Runtime, box: Box, except?: Mob) =>
    isOpen(
        rt.map,
        box,
        here(rt)
            .filter((m) => m !== except)
            .map(blocker)
    ) && inRoom(rt, box);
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
