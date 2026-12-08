// Where things can stand and walk, and going from one place to another. Matches `docs/world/places/`.
import { createCamera, createMover, isOpen, type Direction } from "@ragtechdev/pixel-engine";
import { OBJECT_FOOT, tentBox, tentFootprint, TILE_SIZE, type Box, type TileMap } from "@ragtechdev/pixel-sprites";
import {
    AID,
    BED,
    DOORS,
    DOOR_STEP,
    FRONT_PILES,
    HOME_DOOR,
    HOME_ENTRY,
    HOME_SIZE,
    NOUR_BED,
    ROOM,
    ROOM_ENTRY,
    type PlaceId
} from "../places/index.ts";
import { blocker, feetOf, overlap } from "./constants.ts";
import { planOf } from "./plan.ts";
import { waterEdge } from "./camp-ground.ts";
import { mapSize, type Runtime } from "./runtime.ts";
import type { Mob } from "./types.ts";
import { queryCell } from "@ragtechdev/pixel-sprites";

/** The people in the room Nour is in (the father only once he has come in; neighbours who are indoors are in their tents, out of sight). */
/** Neighbours who have come out of their tents to queue at the give-out, while it is open. */
const queuing = (rt: Runtime, m: Mob) => rt.story.aidOpen && AID.queue.some((q) => q.id === m.def.id);
export const here = (rt: Runtime) =>
    rt.mobs.filter(
        (m) =>
            m.def.place === rt.place && (!planOf(rt, m.def).indoors || queuing(rt, m)) && (m !== rt.father || rt.story.fatherIn) && !m.home
    );
export const inside = (p: PlaceId) => p === "tent" || p === "blue" || p === "school";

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
 * What the neighbours keep out of. Nour can go behind a tent (the kit blocks only its front, so she can walk under its roof's back and be
 * covered by it), but nobody else goes into someone's tent, so they stay out of a tent's whole box above its front and out of its doorway: they
 * never run across the front or in at the door, and keep two pixels off the front's foot.
 */
const closed = new WeakMap<TileMap, Box[]>();
export const tentsClosed = (map: TileMap): Box[] => {
    let boxes = closed.get(map);
    if (!boxes) {
        boxes = map.tents.flatMap((t) => {
            const size = tentBox(t.config);
            const left = t.x * TILE_SIZE;
            const top = t.y * TILE_SIZE;
            const bottom = (t.y + size.height) * TILE_SIZE;
            const door = tentFootprint(t.config)[size.height - 1];
            const from = door.indexOf("D") * TILE_SIZE;
            const to = (door.lastIndexOf("D") + 1) * TILE_SIZE;
            return [
                { x: left, y: top, width: size.width * TILE_SIZE, height: size.height * TILE_SIZE - OBJECT_FOOT },
                { x: left + from, y: bottom - OBJECT_FOOT, width: to - from, height: OBJECT_FOOT },
                // Two pixels of ground in front of the facade, so that someone walking along it is seen on the ground, not on the tent.
                { x: left, y: bottom, width: size.width * TILE_SIZE, height: 2 }
            ];
        });
        closed.set(map, boxes);
    }
    return boxes;
};

/** How far a box's feet stay out of the sea, in pixels, so they stop at the water's edge, not in it. */
const WATER_GAP = 2;
/** How far into the sea a box in the camp is, in pixels (0 or less: on land). The edge is where the tide has it now, so it comes and goes. */
export const intoSea = (rt: Runtime, box: Box): number => {
    if (rt.place !== "camp") return 0;
    const edge = waterEdge(rt.time);
    let limit = Infinity;
    for (let y = box.y; y < box.y + box.height; y += 1) limit = Math.min(limit, edge(y));
    return box.x + box.width - (limit - WATER_GAP);
};

/** The tide has come in over someone's feet: they are moved back to its edge. */
export const shoreShove = (rt: Runtime) => {
    const over = Math.ceil(intoSea(rt, rt.hero.feet));
    if (over > 0) rt.hero.teleport(rt.hero.x - over, rt.hero.y);
};

/** The piles heaped against her door, while they stand: solid through, so the way to the door is shut. */
const frontPiles = (rt: Runtime): Box[] =>
    rt.place !== "house"
        ? []
        : rt.map.objects
              .filter((o) => o.id === "rock_pile" && FRONT_PILES.some(([x, y]) => x === o.x && y === o.y))
              .map((o) => ({ x: o.x * TILE_SIZE, y: o.y * TILE_SIZE, width: 2 * TILE_SIZE, height: 2 * TILE_SIZE }));

export const open = (rt: Runtime, box: Box, except?: Mob) =>
    intoSea(rt, box) <= 0 &&
    isOpen(rt.map, box, [
        ...(except ? tentsClosed(rt.map) : []),
        ...frontPiles(rt),
        ...here(rt)
            .filter((m) => m !== except)
            .map(blocker)
    ]) &&
    inRoom(rt, box);
/** Nour cannot walk across the family's bed. */
export const heroOpen = (rt: Runtime, box: Box) => open(rt, box) && !(rt.place === "tent" && (overlap(box, BED) || overlap(box, NOUR_BED)));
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
    stepAside(rt);
};

/** Anyone standing where Nour has just arrived (coming out of a tent, say) is moved to the nearest free ground, so that neither is stuck. */
const stepAside = (rt: Runtime) => {
    for (const m of here(rt)) {
        if (!overlap(blocker(m), rt.hero.feet)) continue;
        const spots: [number, number][] = [];
        for (let r = 4; r <= 48; r += 4) {
            for (let dx = -r; dx <= r; dx += 4)
                for (let dy = -r; dy <= r; dy += 4) if (Math.max(Math.abs(dx), Math.abs(dy)) === r) spots.push([dx, dy]);
        }
        const free = spots.find(([dx, dy]) => {
            const box = feetOf(m.x + dx, m.y + dy);
            return open(rt, box, m) && !overlap(box, rt.hero.feet);
        });
        if (free) {
            m.x += free[0];
            m.y += free[1];
        }
    }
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
    } else if (place === "house") {
        // Her own front door, once the rubble is cleared from it: in she goes. The other houses' doors are not hers to open.
        const tx = Math.floor((hero.x + TILE_SIZE / 2) / TILE_SIZE);
        const ty = Math.floor((hero.y + TILE_SIZE - 2) / TILE_SIZE);
        if (tx === HOME_DOOR.x && ty === HOME_DOOR.y && rt.story.doorOpen) {
            travel(rt, () => {
                go(rt, "home", HOME_ENTRY.x, HOME_ENTRY.y, HOME_ENTRY.facing);
                rt.story.homeEntered();
            });
        }
    } else if (place === "home") {
        // Out through the doorway in the near wall, back to the step in front of the door.
        if (hero.feet.y + hero.feet.height >= HOME_SIZE.height * TILE_SIZE - 1) {
            travel(rt, () => go(rt, "house", DOOR_STEP.x * TILE_SIZE, (DOOR_STEP.y + 1) * TILE_SIZE, "down"));
        }
    } else if (inside(place) && hero.feet.y + hero.feet.height >= ROOM.height - 1) {
        const door = DOORS.find((d) => d.to === place)!;
        travel(rt, () => go(rt, "camp", door.tile.x * TILE_SIZE, (door.tile.y + 1) * TILE_SIZE, "down"));
    }
}
