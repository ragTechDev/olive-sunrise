import { avatarHands, avatarSeat, buildAvatar, buildIcon, buildObject, toVariant, mapDrawables, queryCell, editMap, TILE_SIZE, mapTileSize, type Box, type PlacedObject, type Raster, type TileMap } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { createCamera, createGame, createMover, isOpen, legPoseOf, type Direction, type Game, type Scene } from "@ragtechdev/pixel-engine";
import { blueInterior, camp, courtyard, DOORS, FATHER_PATH, FATHER_STARTS, HEAP, BED, ROOM, ROOM_ENTRY, SALMA, TENT_START, tentInterior, THEME, YARD_SPAWN, CAMP_SPAWN } from "./maps.ts";
import { NOUR_LOOK, SALMA_LOOK } from "./looks.ts";
import { PEOPLE, type PersonDef, type PlaceId } from "./people.ts";
import { createStory, type Story } from "./story.ts";

/** The picture's size in game pixels when nothing says otherwise: 10 by 9 tiles, the resolution of a classic handheld's screen. A real window gets a view that fits it (`src/fit.ts`). */
export const VIEW = { width: 160, height: 144 } as const;

export interface View {
    readonly width: number;
    readonly height: number;
}

type Ctx = CanvasRenderingContext2D;

export interface World {
    readonly game: Game<Ctx>;
    readonly story: Story;
    /** The map as it is now: the room Nour is in. The camp's changes as rubble is cleared, and the heap by the wall grows. */
    readonly map: () => TileMap;
    /** Which world Nour is in: the camp, the old house, the family tent or the blue tent. */
    readonly place: () => PlaceId;
    /** Whether the hero's feet fit on a tile right now. */
    readonly canEnter: (tx: number, ty: number) => boolean;
    /** Where the people in the room are, in pixels (their tile's top-left corner), by id. */
    readonly people: () => readonly { readonly id: string; readonly x: number; readonly y: number; readonly facing: Direction }[];
    /** Gives the picture another size, for a window that changed: the game goes on where it was. */
    readonly resize: (view: View) => void;
    /** Where the hero is, in pixels and in tiles (the tile their feet are on). */
    readonly hero: { readonly x: number; readonly y: number; readonly tx: number; readonly ty: number; readonly facing: Direction };
}

// One avatar per way of facing and frame of the walk, built the first time it is needed. Their looks are in looks.ts.
const orientation = { up: "back", down: "front", left: "left", right: "right" } as const;
const frames = new Map<string, Raster>();
const frame = (look: object, facing: Direction, legPose: ReturnType<typeof legPoseOf>): Raster => {
    const key = `${JSON.stringify(look)}:${facing}:${legPose}`;
    let raster = frames.get(key);
    if (!raster) frames.set(key, (raster = buildAvatar({ ...look, headOrientation: orientation[facing], legPose })));
    return raster;
};

/** The first painted column of a picture's last row (its feet), to line two pictures of one body up. */
const feetColumn = (r: Raster): number => {
    const row = (r.height - 1) * r.width;
    for (let x = 0; x < r.width; x += 1) if (r.px[row + x]) return x;
    return 0;
};

/** How far a picture with an emote is moved so the body stands where it does in the same picture without one: up by the rows it adds above, across by the columns it adds to the left. */
const emoteShift = (look: object, facing: Direction, legs: ReturnType<typeof legPoseOf>, sprite: Raster): { x: number; y: number } => {
    const base = frame({ ...look, emote: "none" }, facing, legs);
    const baseLeft = Math.floor((TILE_SIZE - base.width) / 2) + feetColumn(base);
    const left = Math.floor((TILE_SIZE - sprite.width) / 2) + feetColumn(sprite);
    return { x: left - baseLeft, y: sprite.height - base.height };
};

/** Whether a look is on its feet: anyone sitting or lying is set down by the point they rest on, not by their feet. */
const standing = (look: object): boolean => ((look as { bodyPose?: string }).bodyPose ?? "stand") === "stand";

/** The point a person who sits or lies rests on, in pixels from the corner of their tile: the middle of the tile, near its foot, unless the person says. */
const RESTING = { x: 8, y: 14 };

/** Where a picture's top-left corner is, as an offset from the corner of its person's tile: standing, the feet are at the foot of the tile; sitting or lying, the point they rest on is at `rest`. */
const placed = (look: object, facing: Direction, sprite: Raster, given?: { x: number; y: number }): { x: number; y: number } => {
    // Standing, the feet are at the foot of the tile, and `rest` only nudges the picture (Lina lying in bed, seen from above, is drawn upright).
    if (standing(look)) return { x: Math.floor((TILE_SIZE - sprite.width) / 2) + (given?.x ?? 0), y: -8 + (given?.y ?? 0) };
    const rest = given ?? RESTING;
    const seat = avatarSeat({ ...look, headOrientation: orientation[facing] });
    return { x: rest.x - Math.round(seat.x), y: rest.y - Math.round(seat.y) };
};

/** Where the hands of a person in a pose are, as screen offsets from their tile's corner: the middle of the hands (or the one hand in use). */
const handsCache = new Map<string, { x: number; y: number }>();
const handPoint = (look: object, facing: Direction, rest?: { x: number; y: number }): { x: number; y: number } => {
    const key = `${JSON.stringify(look)}:${facing}:${JSON.stringify(rest)}`;
    let at = handsCache.get(key);
    if (!at) {
        // An emote makes the picture taller, so the hands are found without it, in the picture the body is drawn from.
        const config = { ...look, emote: "none" as const, headOrientation: orientation[facing] };
        const sprite = buildAvatar(config);
        const hands = Object.values(avatarHands(config));
        const x = hands.length ? hands.reduce((n, h) => n + h.x, 0) / hands.length : sprite.width / 2;
        const y = hands.length ? hands.reduce((n, h) => n + h.y, 0) / hands.length : sprite.height / 2;
        const origin = placed(look, facing, sprite, rest);
        at = { x: origin.x + Math.round(x), y: origin.y + Math.round(y) };
        handsCache.set(key, at);
    }
    return at;
};

/** A cup of tea at avatar scale, cut to its own size: the kit's cup at 8 pixels a tile, with its empty edge trimmed. */
const teaCup = (() => {
    const r = toVariant(buildObject("cup", THEME), { size: 8 });
    let x0 = r.width, x1 = -1, y0 = r.height, y1 = -1;
    for (let y = 0; y < r.height; y += 1) for (let x = 0; x < r.width; x += 1) if (r.px[y * r.width + x]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const width = x1 - x0 + 1;
    const height = y1 - y0 + 1;
    const px = new Uint8Array(width * height);
    for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) px[y * width + x] = r.px[(y + y0) * r.width + x + x0]!;
    return { ...r, width, height, px };
})();

/** The colours of a tent's tarp, seen from inside. The family's is plain canvas, like the tent outside; the blue tent's is blue. */
const TARPS = {
    tent: { base: "#8f8a62", dark: "#6f6b4a", light: "#aaa479", seam: "#5a573c", rope: "#4a3a28" },
    blue: { base: "#5d7fa8", dark: "#46648a", light: "#7b9cc4", seam: "#35506f", rope: "#3a2f24" }
} as const;

/**
 * The tarp walls of a tent, round the room at (x, y). The "back" is the rear wall, the two side walls and the ridge pole overhead; the "front" is
 * the near wall, drawn over everyone, with a gap in the middle for the way out. Rectangles with creases, so it reads as cloth and not masonry.
 */
const drawTarp = (ctx: Ctx, x: number, y: number, kind: keyof typeof TARPS, part: "back" | "front") => {
    const { width: w, height: h, wall, side } = ROOM;
    const colours = TARPS[kind];
    const fill = (colour: string, px: number, py: number, pw: number, ph: number) => {
        ctx.fillStyle = colour;
        ctx.fillRect(Math.round(px), Math.round(py), Math.round(pw), Math.round(ph));
    };
    if (part === "back") {
        fill(colours.base, x, y, w, wall);
        for (let cx = 8; cx < w; cx += 17) fill(colours.dark, x + cx, y, 1, wall);
        for (let cx = 15; cx < w; cx += 17) fill(colours.light, x + cx, y + 2, 1, wall - 3);
        fill(colours.dark, x, y, w, 3);
        fill(colours.seam, x, y + wall - 1, w, 1);
        for (const left of [true, false]) {
            const edge = left ? x : x + w - side;
            fill(colours.dark, edge, y, side, h);
            for (let row = 0; row < h; row += 7) fill(colours.base, left ? edge : edge + 3, y + row, 7, 4);
            fill(colours.seam, left ? edge + side - 1 : edge, y, 1, h);
            fill(colours.light, left ? edge + side - 3 : edge + 1, y + wall, 1, h - wall);
        }
        fill(colours.rope, x, y, w, 1);
        for (const rx of [w * 0.25, w * 0.75]) fill(colours.rope, x + rx, y, 1, 6);
    } else {
        const top = h - 9;
        for (const [from, to] of [[0, ROOM.gapFrom], [ROOM.gapTo, w]] as const) {
            fill(colours.base, x + from, y + top, to - from, 9);
            fill(colours.dark, x + from, y + top, to - from, 2);
            fill(colours.seam, x + from, y + h - 1, to - from, 1);
        }
        for (const edge of [ROOM.gapFrom - 3, ROOM.gapTo]) {
            fill(colours.light, x + edge, y + top, 3, 9);
            fill(colours.dark, x + edge + (edge < w / 2 ? 2 : 0), y + top, 1, 9);
        }
    }
};

/** How fast the father walks in, in pixels a second; and how fast a neighbour strolls. */
const FATHER_SPEED = 34;
const STROLL_SPEED = 16;
/** Seconds the map takes to pass from Huda's hand to Nour's. */
const HANDOFF = 0.9;
/** Seconds a cleared pile of rubble pulses for. */
const PULSE = 0.4;
/** How far in front of their feet the hero reaches, in pixels: a near point and a far one, so a thing is found whether they stand flush against it or a step away. */
const REACH = [4, 12] as const;
/** The feet of someone standing at a tile's corner (x, y): the same box as the hero's. */
const feetOf = (x: number, y: number): Box => ({ x: x + 3, y: y + 12, width: 10, height: 4 });
/** What a person blocks: their feet, or, sitting on the floor, the place they sit (Rana on the rug), where the picture is drawn. */
const blocker = (m: { x: number; y: number; def: { rest?: { x: number; y: number }; look: object } }): Box =>
    standing(m.def.look) || !m.def.rest ? feetOf(m.x, m.y) : { x: m.x + m.def.rest.x - 7, y: m.y + m.def.rest.y - 6, width: 14, height: 6 };
const overlap = (a: Box, b: Box) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
const turnedAway: Record<Direction, Direction> = { up: "down", down: "up", left: "right", right: "left" };

/** A person in the world: where they stand now (pixels), and what they are doing. */
interface Mob {
    readonly def: PersonDef;
    x: number;
    y: number;
    facing: Direction;
    moving: boolean;
    /** Seconds left of standing still, for a wanderer. */
    wait: number;
    goal: { x: number; y: number } | undefined;
    /** Which of their lines comes next. */
    next: number;
    /** In the middle of a talk: they stand and look at Nour. */
    talking: boolean;
}

/** A small repeatable random number generator, so the people of the camp wander the same way in every test. */
const random = (seed: number) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** The day's world: the family tent, the camp and the blue tent. The hero walks freely; A speaks to, or clears, what is in front of them. */
export function createWorld(initial: View = VIEW, touch?: () => boolean): World {
    const story = createStory(touch);
    const chance = random(11);
    const maps: Record<PlaceId, TileMap> = { camp: camp(), house: courtyard(), tent: tentInterior, blue: blueInterior };
    let place: PlaceId = "tent";
    let map = maps[place];
    let hero = createMover({ x: TENT_START.x, y: TENT_START.y, facing: "right", assist: 3 });
    const mobs = PEOPLE.map((def): Mob => ({
        def,
        x: def.id === "father" ? FATHER_STARTS.x : def.x * TILE_SIZE,
        y: def.id === "father" ? FATHER_STARTS.y : def.y * TILE_SIZE,
        facing: def.facing,
        moving: false,
        wait: 1 + chance() * 3,
        goal: undefined,
        next: 0,
        talking: false
    }));
    const father = mobs.find((m) => m.def.id === "father")!;
    let fatherStep = 0;
    let view = initial;
    const mapSize = () => { const t = mapTileSize(map); return { width: t.width * TILE_SIZE, height: t.height * TILE_SIZE }; };
    let camera = createCamera(view, mapSize());
    const follow = () => camera.follow(hero.x + TILE_SIZE / 2, hero.y + TILE_SIZE / 2);
    // The pile that just cleared, pulsing for a moment so the player sees what changed.
    let pulse: { x: number; y: number; left: number } | undefined;
    // The map passing from Huda to Nour.
    let handoff: { left: number; from: { x: number; y: number }; what: "map" | "newspaper" } | undefined;
    let handedOver = false;

    /** Seconds the world has been running, for the little things people do while they stand. */
    let time = 0;
    /** How a person looks right now: their own look, in the pose of their idle loop (Mother holds out the newspaper until Nour takes it). */
    const lookOf = (m: Mob): object => {
        if (m.def.id === "mother" && story.newspaperWith === "mother") return { ...m.def.look, armPose: "reach", emote: "question" };
        const idle = m.def.idle;
        if (!idle || m.moving) return m.def.look;
        const at = Math.floor((time * 1000) / idle.ms + m.def.x * 3 + m.def.y) % idle.frames.length;
        return { ...m.def.look, ...idle.frames[at] };
    };

    const here = () => mobs.filter((m) => m.def.place === place && (m !== father || story.fatherIn));
    const inside = (p: PlaceId) => p === "tent" || p === "blue";
    /** Inside a tent Nour stays between the tarp walls, and leaves only through the gap in the near wall. */
    const inRoom = (box: Box) => {
        if (!inside(place)) return true;
        const gap = box.x >= ROOM.gapFrom && box.x + box.width <= ROOM.gapTo;
        return box.x >= ROOM.side && box.x + box.width <= ROOM.width - ROOM.side && box.y >= ROOM.wall - 2 && box.y + box.height <= (gap ? ROOM.height + 4 : ROOM.height - 9);
    };
    const open = (box: Box, except?: Mob) => isOpen(map, box, here().filter((m) => m !== except).map(blocker)) && inRoom(box);
    // Nour cannot walk across the family's bed.
    const heroOpen = (box: Box) => open(box) && !(place === "tent" && overlap(box, BED));
    const canEnter = (tx: number, ty: number) => heroOpen({ x: tx * TILE_SIZE + 3, y: ty * TILE_SIZE + 12, width: 10, height: 4 });

    const setMap = (next: TileMap) => {
        map = next;
        maps[place] = next;
    };

    /** Goes to another room, at a pixel position and facing a way. */
    const go = (to: PlaceId, x: number, y: number, facing: Direction) => {
        place = to;
        map = maps[to];
        hero = createMover({ x, y, facing, assist: 3 });
        camera = createCamera(view, mapSize());
        follow();
    };

    /** The pile of rubble that covers a tile, if there is one. */
    const pileAt = (tx: number, ty: number): PlacedObject | undefined =>
        map.objects.find((o) => o.id === "rock_pile" && tx >= o.x && tx < o.x + 2 && ty >= o.y && ty < o.y + 2);

    /** Clears the pile of rubble that covers a tile, if there is one: the pile goes, and one piece joins the sorted heap by the wall. */
    const clear = (tx: number, ty: number): boolean => {
        const pile = pileAt(tx, ty);
        if (!pile) return false;
        const heap = map.objects.find((o) => o.id === "rock_heap" && o.x === HEAP.x && o.y === HEAP.y);
        setMap(editMap(map, {
            remove: [{ id: "rock_pile", x: pile.x, y: pile.y }, ...(heap ? [{ id: "rock_heap" as const, x: HEAP.x, y: HEAP.y }] : [])],
            add: [{ id: "rock_heap", x: HEAP.x, y: HEAP.y, count: (heap?.count ?? 0) + 1 }]
        }));
        pulse = { x: pile.x, y: pile.y, left: PULSE };
        return true;
    };

    /** The person whose tile covers a point, if anyone. */
    const personAt = (px: number, py: number): Mob | undefined =>
        here().find((m) => px >= m.x && px < m.x + TILE_SIZE && py >= m.y + 2 && py < m.y + TILE_SIZE + 2);

    const speakTo = (m: Mob) => {
        m.talking = true;
        m.facing = turnedAway[hero.facing];
        if (m.def.id === "huda" && story.phase === "errand") return void story.huda();
        // Her mother holds out the newspaper: it flies from her hands to Nour's.
        if (m.def.id === "mother" && story.takePamphlet()) return void (handoff = { left: HANDOFF, from: { x: m.x, y: m.y }, what: "newspaper" });
        const lines = m.def.lines;
        story.speak(m.def.name, lines[m.next % lines.length]!);
        m.next += 1;
    };

    /** What A does: someone in front of the hero, the kettle, or a pile of rubble. */
    const interact = () => {
        for (const reach of REACH) {
            const point = hero.ahead(reach);
            const who = personAt(point.x, point.y);
            if (who) return void speakTo(who);
            const tx = Math.floor(point.x / TILE_SIZE);
            const ty = Math.floor(point.y / TILE_SIZE);
            if (queryCell(map, tx, ty)?.object === "kettle") return void story.kettle();
            if (pileAt(tx, ty)) {
                if (story.phase !== "clearing" && story.phase !== "parts") return void story.rubble();
                if (clear(tx, ty)) story.rubble();
                return;
            }
        }
    };

    /** The father's walk into the tent: to the next point of the path and, at the last, facing the mother. */
    const fatherWalks = (dt: number) => {
        const goal = FATHER_PATH[fatherStep];
        if (!goal) {
            father.facing = "up";
            father.moving = false;
            return void story.fatherArrived();
        }
        const dx = goal.x - father.x;
        const dy = goal.y - father.y;
        const distance = Math.hypot(dx, dy);
        const move = FATHER_SPEED * dt;
        father.facing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "left" : "right") : "up";
        const arrives = distance <= move;
        const nx = arrives ? goal.x : father.x + (dx / distance) * move;
        const ny = arrives ? goal.y : father.y + (dy / distance) * move;
        // He does not walk through Nour: if she is in his way he waits where he is.
        if (overlap(feetOf(nx, ny), hero.feet)) {
            father.moving = false;
            return;
        }
        father.moving = true;
        father.x = nx;
        father.y = ny;
        if (arrives) fatherStep += 1;
    };

    /** The people of the camp: a stroll for those with an area to keep to, standing still for the rest, and always facing Nour while she talks to them. */
    const wander = (m: Mob, dt: number) => {
        const area = m.def.roam;
        if (!area || place !== "camp") return;
        if (m.talking || story.busy) {
            m.moving = false;
            if (!story.busy) m.talking = false;
            return;
        }
        if (!m.goal) {
            m.moving = false;
            m.wait -= dt;
            if (m.wait > 0) return;
            m.goal = {
                x: (area.x + Math.floor(chance() * area.width)) * TILE_SIZE,
                y: (area.y + Math.floor(chance() * area.height)) * TILE_SIZE
            };
        }
        const dx = m.goal.x - m.x;
        const dy = m.goal.y - m.y;
        const along = Math.abs(dx) > 1 ? "x" : "y";
        const sign = Math.sign(along === "x" ? dx : dy);
        if (sign === 0 || (Math.abs(dx) <= 1 && Math.abs(dy) <= 1)) {
            m.goal = undefined;
            m.wait = 1.5 + chance() * 4;
            m.moving = false;
            return;
        }
        const step = Math.min(STROLL_SPEED * dt, Math.abs(along === "x" ? dx : dy));
        const nx = along === "x" ? m.x + sign * step : m.x;
        const ny = along === "y" ? m.y + sign * step : m.y;
        m.facing = along === "x" ? (sign < 0 ? "left" : "right") : sign < 0 ? "up" : "down";
        const box = feetOf(nx, ny);
        if (open(box, m) && !overlap(box, hero.feet)) {
            m.x = nx;
            m.y = ny;
            m.moving = true;
        } else {
            // In the way: stop, and think again in a moment.
            m.goal = undefined;
            m.wait = 0.6 + chance();
            m.moving = false;
        }
    };

    /** Seconds Nour has spent walking to her mother; if something in the way holds her up, she is put beside her. */
    let toMother = 0;
    const walkToMother = (dt: number) => {
        const mother = mobs.find((m) => m.def.id === "mother")!;
        const stand = { x: mother.x + TILE_SIZE, y: mother.y };
        const dx = stand.x - hero.x;
        const dy = stand.y - hero.y;
        toMother += dt;
        if (toMother > 4) {
            hero = createMover({ x: stand.x, y: stand.y, facing: "left", assist: 3 });
            return;
        }
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
            hero.step(dt, Math.abs(dx) > 1 ? (dx < 0 ? "left" : "right") : dy < 0 ? "up" : "down", heroOpen);
            return;
        }
        // Beside her, on her right: turn to face her and take it.
        hero.step(dt, "left", heroOpen);
        interact();
    };

    const scene = (game: Game<Ctx>): Scene<Ctx> => ({
        enter() {
            follow();
        },
        update(dt) {
            story.update(dt);
            time += dt;
            if (story.fatherEntering) fatherWalks(dt);
            for (const m of here()) wander(m, dt);
            if (pulse && (pulse.left -= dt) <= 0) pulse = undefined;
            if (handoff && (handoff.left -= dt) <= 0) handoff = undefined;
            // Huda has handed the map over: it flies from her to Nour.
            if (story.hasMap && !handedOver) {
                handedOver = true;
                const huda = mobs.find((m) => m.def.id === "huda")!;
                handoff = { left: HANDOFF, from: { x: huda.x, y: huda.y }, what: "map" };
            }
            // Choosing a place on the map takes her there at once: the camp and the old house are different worlds, too far to walk between.
            const trip = story.takeTrip();
            if (trip === "house") {
                go("house", YARD_SPAWN.x * TILE_SIZE, YARD_SPAWN.y * TILE_SIZE, YARD_SPAWN.facing);
                story.arrive();
            } else if (trip === "camp") {
                go("camp", CAMP_SPAWN.x * TILE_SIZE, CAMP_SPAWN.y * TILE_SIZE, CAMP_SPAWN.facing);
            }
            if (game.input.wasPressed("start")) story.toggleMap();
            if (story.pamphletOpen) {
                // The pamphlet is open: the hero waits, and A or B puts it down.
                hero.step(dt, null, heroOpen);
                if (game.input.wasPressed("a") || game.input.wasPressed("b")) story.closePamphlet();
            } else if (story.mapOpen) {
                // The map is open: the hero waits, A chooses the house, B shuts it again.
                hero.step(dt, null, heroOpen);
                if (game.input.wasPressed("a")) story.markHouse();
                if (game.input.wasPressed("b")) story.toggleMap();
            } else if (story.newspaperWith === "mother" && !story.busy) {
                // Mother holds out the newspaper: Nour goes to her by herself, up beside her, and takes it.
                walkToMother(dt);
            } else if (story.busy || story.fatherEntering) {
                // Talking: A moves the text on, up and down choose, and the hero stands still.
                hero.step(dt, null, heroOpen);
                if (game.input.wasPressed("up")) story.dialogue.move(-1);
                if (game.input.wasPressed("down")) story.dialogue.move(1);
                if (game.input.wasPressed("a")) story.dialogue.advance();
            } else {
                hero.step(dt, game.input.heldDirection(), heroOpen, game.input.isDown("b") ? 2 : 1);
                if (game.input.wasPressed("a")) interact();
            }
            // Doors: into a tent from the camp, and out of it through the gap in its near wall.
            if (place === "camp") {
                const door = DOORS.find((d) => d.tile.x === Math.floor((hero.x + TILE_SIZE / 2) / TILE_SIZE) && d.tile.y === Math.floor((hero.y + TILE_SIZE - 2) / TILE_SIZE));
                if (door) go(door.to, ROOM_ENTRY.x, ROOM_ENTRY.y, "up");
            } else if (inside(place) && hero.feet.y + hero.feet.height >= ROOM.height - 1) {
                const door = DOORS.find((d) => d.to === place)!;
                go("camp", door.tile.x * TILE_SIZE, (door.tile.y + 1) * TILE_SIZE, "down");
            }
            follow();
        },
        render(ctx) {
            ctx.fillStyle = "#d4a972"; // warm clay, round the room
            ctx.fillRect(0, 0, view.width, view.height);
            const drawables = mapDrawables(map, THEME, undefined, { edges: "soft" });
            drawRaster(ctx, drawables.ground, -camera.x, -camera.y);
            if (pulse) {
                ctx.fillStyle = `rgba(255, 244, 200, ${(pulse.left / PULSE) * 0.7})`;
                ctx.fillRect(pulse.x * TILE_SIZE - camera.x, pulse.y * TILE_SIZE - camera.y, 2 * TILE_SIZE, 2 * TILE_SIZE);
            }
            const tarp = !inside(place) ? undefined : place === "blue" ? "blue" : "tent";
            if (tarp) drawTarp(ctx, -camera.x, -camera.y, tarp, "back");
            // Everything that stands is drawn back to front by the line it stands on, so a wall covers a character behind it and a character in
            // front covers the wall. Characters are a tile and a half tall, so they stand 8 px above their tile, and are centred on it.
            const character = (look: object, facing: Direction, x: number, y: number, legs: ReturnType<typeof legPoseOf>, rest?: { x: number; y: number }) => (c: Ctx) => {
                const sprite = frame(look, facing, legs);
                if (!standing(look)) {
                    // Sitting or lying: the picture is set down by the point it rests on, which already allows for an emote above the head.
                    const at = placed(look, facing, sprite, rest);
                    drawRaster(c, sprite, x - camera.x + at.x, y - camera.y + at.y);
                    return;
                }
                // An emote makes the picture taller (and sometimes wider), so the body is lined up on its feet with the picture it has without one.
                const shift = (look as { emote?: string }).emote && (look as { emote?: string }).emote !== "none" ? emoteShift(look, facing, legs, sprite) : { x: 0, y: 0 };
                const at = placed(look, facing, sprite, rest);
                drawRaster(c, sprite, x - camera.x + at.x - shift.x, y - camera.y + at.y - shift.y);
            };
            const things: { sortY: number; draw: (c: Ctx) => void }[] = [
                ...drawables.standing.map((d) => ({ sortY: d.sortY, draw: (c: Ctx) => drawRaster(c, d.raster, d.x - camera.x, d.y - camera.y) })),
                ...here().map((m) => ({ sortY: m.y + TILE_SIZE, draw: character(lookOf(m), m.facing, m.x, m.y, legPoseOf({ x: m.x, y: m.y, facing: m.facing, moving: m.moving }), m.def.rest) })),
                // A cup of tea in the hand, where the hand is in the pose.
                ...here().filter((m) => m.def.idle?.cup).map((m) => ({
                    sortY: m.y + TILE_SIZE + 1,
                    draw: (c: Ctx) => {
                        const hand = handPoint(lookOf(m), m.facing, m.def.rest);
                        drawRaster(c, teaCup, m.x - camera.x + hand.x - Math.floor(teaCup.width / 2), m.y - camera.y + hand.y - Math.floor(teaCup.height / 2));
                    }
                })),
                // The newspaper in her mother's hands, until Nour takes it.
                ...(story.newspaperWith === "mother" ? here().filter((m) => m.def.id === "mother").map((m) => ({ sortY: m.y + TILE_SIZE + 1, draw: (c: Ctx) => { const hand = handPoint(lookOf(m), m.facing, m.def.rest); drawRaster(c, buildIcon("newspaper"), m.x - camera.x + hand.x - 8, m.y - camera.y + hand.y - 11); } })) : []),
                ...(place === "house" ? [{ sortY: (SALMA.y + 1) * TILE_SIZE, draw: character(SALMA_LOOK, "down", SALMA.x * TILE_SIZE, SALMA.y * TILE_SIZE, "neutral") }] : []),
                { sortY: hero.y + TILE_SIZE, draw: character(handoff?.what === "map" ? { ...NOUR_LOOK, emote: "idea" } : NOUR_LOOK, hero.facing, hero.x, hero.y, legPoseOf(hero)) }
            ].sort((a, b) => a.sortY - b.sortY);
            for (const thing of things) thing.draw(ctx);
            if (tarp) drawTarp(ctx, -camera.x, -camera.y, tarp, "front");
            // The map, on its way from Huda's hand to Nour's.
            if (handoff) {
                const t = 1 - handoff.left / HANDOFF;
                const x = handoff.from.x + (hero.x - handoff.from.x) * t;
                const y = handoff.from.y + (hero.y - handoff.from.y) * t - Math.sin(t * Math.PI) * 10 - 8;
                drawRaster(ctx, handoff.what === "map" ? buildIcon("willage_map") : buildIcon("newspaper"), x - camera.x, y - camera.y);
            }
        }
    });

    const game = createGame<Ctx>({ scene });
    return {
        game,
        story,
        map: () => map,
        place: () => place,
        canEnter,
        people: () => here().map((m) => ({ id: m.def.id, x: m.x, y: m.y, facing: m.facing })),
        resize(next) {
            view = next;
            camera = createCamera(next, mapSize());
            follow();
        },
        hero: {
            get x() {
                return hero.x;
            },
            get y() {
                return hero.y;
            },
            get tx() {
                return Math.floor((hero.x + TILE_SIZE / 2) / TILE_SIZE);
            },
            get ty() {
                return Math.floor((hero.y + TILE_SIZE - 2) / TILE_SIZE);
            },
            get facing() {
                return hero.facing;
            }
        }
    };
}
