import { avatarHandPoint, buildHeldObject, buildIcon, buildTentWalls, burningObjects, flameAt, mapDrawables, placeAvatar, queryCell, editMap, TILE_SIZE, mapTileSize, type AvatarConfig, type Box, type PlacedObject, type Raster, type TileMap } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { createCamera, createGame, createMover, createToss, createTransition, createWanderer, isOpen, legPoseOf, stepToward, type Wanderer, type Direction, type Game, type Scene } from "@ragtechdev/pixel-engine";
import { blueInterior, camp, courtyard, DOORS, FATHER_PATH, FATHER_STARTS, HEAP, BED, ROOM, ROOM_ENTRY, SALMA, TENT_START, tentInterior, THEME, YARD_SPAWN, CAMP_SPAWN } from "./places/index.ts";
import { NOUR_LOOK, SALMA_LOOK } from "./characters/index.ts";
import { PEOPLE, type PersonDef } from "./characters/index.ts";
import type { PlaceId } from "./places/index.ts";

import { createStory, type Story } from "./story/index.ts";

/** The picture's size in game pixels when nothing says otherwise: 10 by 9 tiles, the resolution of a classic handheld's screen. A real window gets a view that fits it (the engine's `fitWindow`). */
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
    /** Whether the screen is fading between one place and another. */
    readonly transitioning: () => boolean;
    /** Whether the hero's feet fit on a tile right now. */
    readonly canEnter: (tx: number, ty: number) => boolean;
    /** Where the people in the room are, in pixels (their tile's top-left corner), by id. */
    readonly people: () => readonly { readonly id: string; readonly x: number; readonly y: number; readonly facing: Direction }[];
    /** Gives the picture another size, for a window that changed: the game goes on where it was. */
    readonly resize: (view: View) => void;
    /** Where the hero is, in pixels and in tiles (the tile their feet are on). */
    readonly hero: { readonly x: number; readonly y: number; readonly tx: number; readonly ty: number; readonly facing: Direction };
}

/** Whether a look is on its feet: anyone sitting or lying is held by the point they rest on, not by their feet. */
const standing = (look: object): boolean => ((look as { bodyPose?: string }).bodyPose ?? "stand") === "stand";

/** A cup of tea at avatar scale, cut to its own size (the kit's cup at 8 pixels a tile, its empty edge trimmed). */
const teaCup = buildHeldObject("cup", THEME);
/** Huda's kettle at avatar scale, for Nour to carry to Yousef. */
const carriedKettle = buildHeldObject("kettle", THEME);

/** How fast the father walks in, in pixels a second; and how fast a neighbour strolls. */
const FATHER_SPEED = 34;
const STROLL_SPEED = 16;
const RUN_SPEED = 44;
/** Seconds the map takes to pass from Huda's hand to Nour's. */
const HANDOFF = 0.9;
const ACTIONS = ["a", "b", "start", "up", "down", "left", "right"] as const;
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
    /** Seconds a wanderer stands before the first walk. */
    wait: number;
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
    const toss = createToss<"map" | "newspaper" | "kettle">({ duration: HANDOFF, arc: 10 });
    let handedOver = false;
    // Going from one place to another fades the screen to a warm dark and back, so the cut is soft: Nour waits while it darkens, then the move is made.
    const transition = createTransition();
    const travel = (action: () => void) => void transition.start(action);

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
        // Yousef is handed Huda's kettle: it flies from Nour to him.
        if (m.def.id === "yousef" && story.yousef()) return void toss.start("kettle", { x: hero.x, y: hero.y }, { x: m.x, y: m.y });
        // Her mother holds out the newspaper: it flies from her hands to Nour's.
        if (m.def.id === "mother" && story.takePamphlet()) return void toss.start("newspaper", { x: m.x, y: m.y }, () => ({ x: hero.x, y: hero.y }));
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
        const next = stepToward(father, goal, FATHER_SPEED * dt, father.facing, 0);
        if (next.arrived) {
            fatherStep += 1;
            return;
        }
        father.facing = next.facing;
        // He does not walk through Nour: if she is in his way he waits where he is.
        if (overlap(feetOf(next.x, next.y), hero.feet)) {
            father.moving = false;
            return;
        }
        father.moving = true;
        father.x = next.x;
        father.y = next.y;
    };

    /** The people of the camp: a stroll (or a run) for those with an area to keep to, standing still for the rest, and always facing Nour while she talks to them. */
    const wanderers = new Map<Mob, Wanderer>();
    for (const m of mobs) {
        const { roam, run } = m.def;
        if (!roam) continue;
        wanderers.set(m, createWanderer({
            area: roam, cell: TILE_SIZE, speed: run ? RUN_SPEED : STROLL_SPEED, random: chance, wait: m.wait, facing: m.facing,
            rest: run ? [0.2, 1] : [1.5, 5.5], bump: run ? [0.2, 0.6] : [0.6, 1.6]
        }));
    }
    const wander = (m: Mob, dt: number) => {
        const wanderer = wanderers.get(m);
        if (!wanderer || place !== "camp") return;
        if (m.talking || story.busy) {
            wanderer.stop();
            m.moving = false;
            if (!story.busy) m.talking = false;
            return;
        }
        wanderer.face(m.facing);
        const at = wanderer.update(dt, { x: m.x, y: m.y }, (next) => {
            const box = feetOf(next.x, next.y);
            return open(box, m) && !overlap(box, hero.feet);
        });
        m.x = at.x;
        m.y = at.y;
        m.facing = wanderer.facing;
        m.moving = wanderer.moving;
    };

    /** Seconds Nour has spent walking to her mother; if something in the way holds her up, she is put beside her. */
    let toMother = 0;
    const walkToMother = (dt: number) => {
        const mother = mobs.find((m) => m.def.id === "mother")!;
        const stand = { x: mother.x + TILE_SIZE, y: mother.y };
        toMother += dt;
        if (toMother > 4) {
            hero = createMover({ x: stand.x, y: stand.y, facing: "left", assist: 3 });
            return;
        }
        const toward = stepToward(hero, stand, 1, hero.facing);
        if (!toward.arrived) {
            hero.step(dt, toward.facing, heroOpen);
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
            // Any button ends the quiet pause at the start of the day.
            if (ACTIONS.some((a) => game.input.wasPressed(a))) story.skipOpening();
            transition.update(dt);
            if (story.fatherEntering) fatherWalks(dt);
            for (const m of here()) wander(m, dt);
            if (pulse && (pulse.left -= dt) <= 0) pulse = undefined;
            toss.update(dt);
            // Huda has handed the map over: it flies from her to Nour.
            if (story.hasMap && !handedOver) {
                handedOver = true;
                const huda = mobs.find((m) => m.def.id === "huda")!;
                toss.start("map", { x: huda.x, y: huda.y }, () => ({ x: hero.x, y: hero.y }));
            }
            // Huda has passed her kettle to Nour: it flies from her to Nour.
            if (story.takeKettleHandoff() === "huda") {
                const huda = mobs.find((m) => m.def.id === "huda")!;
                toss.start("kettle", { x: huda.x, y: huda.y }, () => ({ x: hero.x, y: hero.y }));
            }
            // Choosing a place on the map takes her there at once: the camp and the old house are different worlds, too far to walk between.
            const trip = story.takeTrip();
            if (trip === "house") {
                travel(() => {
                    go("house", YARD_SPAWN.x * TILE_SIZE, YARD_SPAWN.y * TILE_SIZE, YARD_SPAWN.facing);
                    story.arrive();
                });
            } else if (trip === "camp") {
                travel(() => go("camp", CAMP_SPAWN.x * TILE_SIZE, CAMP_SPAWN.y * TILE_SIZE, CAMP_SPAWN.facing));
            }
            if (game.input.wasPressed("start")) story.toggleMap();
            if (transition.leaving) {
                // The screen is darkening: she waits for the other side.
                hero.step(dt, null, heroOpen);
            } else if (story.pamphletOpen) {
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
            if (transition.leaving) {
                // Already on her way.
            } else if (place === "camp") {
                // The foot of a tent's doorway (the kit's `door` cell) is the way in.
                const cell = queryCell(map, Math.floor((hero.x + TILE_SIZE / 2) / TILE_SIZE), Math.floor((hero.y + TILE_SIZE - 2) / TILE_SIZE));
                const door = cell?.door && cell.tent ? DOORS.find((d) => d.tent.x === cell.tent!.x && d.tent.y === cell.tent!.y) : undefined;
                if (door) travel(() => go(door.to, ROOM_ENTRY.x, ROOM_ENTRY.y, "up"));
            } else if (inside(place) && hero.feet.y + hero.feet.height >= ROOM.height - 1) {
                const door = DOORS.find((d) => d.to === place)!;
                travel(() => go("camp", door.tile.x * TILE_SIZE, (door.tile.y + 1) * TILE_SIZE, "down"));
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
            const tarp = !inside(place) ? undefined : place === "blue" ? "blue" : "canvas";
            if (tarp) drawRaster(ctx, buildTentWalls({ ...ROOM, color: tarp }).back, -camera.x, -camera.y);
            // Everything that stands is drawn back to front by the line it stands on, so a wall covers a character behind it and a character in
            // front covers the wall. Characters are a tile and a half tall, so they stand 8 px above their tile, and are centred on it.
            const character = (look: object, facing: Direction, x: number, y: number, legs: ReturnType<typeof legPoseOf>, rest?: { x: number; y: number }) => (c: Ctx) => {
                const at = placeAvatar(look as AvatarConfig, facing, legs, rest);
                drawRaster(c, at.raster, x - camera.x + at.x, y - camera.y + at.y);
            };
            const things: { sortY: number; draw: (c: Ctx) => void }[] = [
                ...drawables.standing.map((d) => ({ sortY: d.sortY, draw: (c: Ctx) => drawRaster(c, d.raster, d.x - camera.x, d.y - camera.y) })),
                ...here().map((m) => ({ sortY: m.y + TILE_SIZE, draw: character(lookOf(m), m.facing, m.x, m.y, legPoseOf({ x: m.x, y: m.y, facing: m.facing, moving: m.moving }), m.def.rest) })),
                // A cup of tea in the hand, where the hand is in the pose.
                ...here().filter((m) => m.def.idle?.cup).map((m) => ({
                    sortY: m.y + TILE_SIZE + 1,
                    draw: (c: Ctx) => {
                        const hand = avatarHandPoint(lookOf(m) as AvatarConfig, m.facing, m.def.rest);
                        drawRaster(c, teaCup, m.x - camera.x + hand.x - Math.floor(teaCup.width / 2), m.y - camera.y + hand.y - Math.floor(teaCup.height / 2));
                    }
                })),
                // The newspaper in her mother's hands, until Nour takes it.
                ...(story.newspaperWith === "mother" ? here().filter((m) => m.def.id === "mother").map((m) => ({ sortY: m.y + TILE_SIZE + 1, draw: (c: Ctx) => { const hand = avatarHandPoint(lookOf(m) as AvatarConfig, m.facing, m.def.rest); drawRaster(c, buildIcon("newspaper"), m.x - camera.x + hand.x - 8, m.y - camera.y + hand.y - 11); } })) : []),
                // The fires, flickering: the frame of the cycle they are on drawn over the object, each out of step with its neighbour.
                ...burningObjects(map).map((o) => {
                    const flame = flameAt(o, time, THEME)!;
                    return { sortY: flame.sortY, draw: (c: Ctx) => drawRaster(c, flame.raster, flame.x - camera.x, flame.y - camera.y) };
                }),
                ...(place === "house" ? [{ sortY: (SALMA.y + 1) * TILE_SIZE, draw: character(SALMA_LOOK, "down", SALMA.x * TILE_SIZE, SALMA.y * TILE_SIZE, "neutral") }] : []),
                { sortY: hero.y + TILE_SIZE, draw: (c: Ctx) => {
                    const carrying = story.carryingKettle;
                    const look = toss.flight?.item === "map" ? { ...NOUR_LOOK, emote: "idea" } : carrying ? { ...NOUR_LOOK, armPose: "carry", armSide: "right" } : NOUR_LOOK;
                    character(look, hero.facing, hero.x, hero.y, legPoseOf(hero))(c);
                    // Huda's kettle in her hand, once it has landed there.
                    // From behind (she faces up) the kettle is held in front of her, out of sight, and so are her hands (the kit draws no hand from behind).
                    if (carrying && toss.flight?.item !== "kettle" && hero.facing !== "up") {
                        const hand = avatarHandPoint(look as AvatarConfig, hero.facing);
                        drawRaster(c, carriedKettle, hero.x - camera.x + hand.x - Math.floor(carriedKettle.width / 2), hero.y - camera.y + hand.y - Math.floor(carriedKettle.height / 2));
                    }
                } }
            ].sort((a, b) => a.sortY - b.sortY);
            for (const thing of things) thing.draw(ctx);
            if (tarp) drawRaster(ctx, buildTentWalls({ ...ROOM, color: tarp }).front, -camera.x, -camera.y);
            // The map, on its way from Huda's hand to Nour's.
            const flight = toss.flight;
            if (flight) {
                drawRaster(ctx, flight.item === "kettle" ? carriedKettle : flight.item === "map" ? buildIcon("willage_map") : buildIcon("newspaper"), flight.x - camera.x, flight.y - 8 - camera.y);
            }
            // Going from one place to another: the picture fades to a warm dark and back.
            const dark = transition.alpha;
            if (dark > 0) {
                ctx.fillStyle = `rgba(43, 29, 18, ${Math.min(1, dark)})`;
                ctx.fillRect(0, 0, view.width, view.height);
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
        transitioning: () => transition.active,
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
