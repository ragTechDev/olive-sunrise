import { buildAvatar, mapDrawables, queryCell, editMap, TILE_SIZE, mapTileSize, type Box, type PlacedObject, type Raster, type TileMap } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { createCamera, createGame, createMover, isOpen, legPoseOf, type Direction, type Game, type Scene } from "@ragtechdev/pixel-engine";
import { courtyard, FATHER_PATH, FATHER_STARTS, HEAP, HUDA, SALMA, START, TENT_CAST, tentInterior, THEME, YARD_EDGE } from "./maps.ts";
import { FATHER_LOOK, HUDA_LOOK, MOTHER_LOOK, NOUR_LOOK, SALMA_LOOK, SISTER_LOOKS } from "./looks.ts";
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
    /** The map as it is now: it changes as rubble is cleared, and the heap by the wall grows. */
    readonly map: () => TileMap;
    /** Whether the hero's feet fit on a tile right now. */
    readonly canEnter: (tx: number, ty: number) => boolean;
    /** Gives the picture another size, for a window that changed: the game goes on where it was. */
    readonly resize: (view: View) => void;
    /** Where the hero is, in pixels and in tiles (the tile their feet are on). */
    readonly hero: { readonly x: number; readonly y: number; readonly tx: number; readonly ty: number; readonly facing: Direction };
}

// One avatar per way of facing and frame of the walk, built the first time it is needed. Their looks are in looks.ts.
const orientation = { up: "back", down: "front", left: "left", right: "right" } as const;
const nour = NOUR_LOOK;
const salma = SALMA_LOOK;
const frames = new Map<string, Raster>();
const frame = (look: object, facing: Direction, legPose: ReturnType<typeof legPoseOf>): Raster => {
    const key = `${JSON.stringify(look)}:${facing}:${legPose}`;
    let raster = frames.get(key);
    if (!raster) frames.set(key, (raster = buildAvatar({ ...look, headOrientation: orientation[facing], legPose })));
    return raster;
};


/** Colours of the tarp. It is the same canvas as the tent seen from outside, a little faded and creased. */
const TARP = { base: "#8f8a62", dark: "#6f6b4a", light: "#aaa479", seam: "#5a573c", rope: "#4a3a28" } as const;

/**
 * The tarp walls of the tent, round a room at (x, y) of size w by h. The "back" is the rear wall and the two sloping sides, with the ridge pole
 * overhead; the "front" is the near wall, drawn over everyone, with a gap in the middle for the door out. Made of rectangles and slanted strips
 * with creases, so it reads as cloth and not as masonry.
 */
const drawTarp = (ctx: Ctx, x: number, y: number, w: number, h: number, part: "back" | "front") => {
    const wall = 28;
    const side = 9;
    const fill = (colour: string, px: number, py: number, pw: number, ph: number) => {
        ctx.fillStyle = colour;
        ctx.fillRect(Math.round(px), Math.round(py), Math.round(pw), Math.round(ph));
    };
    if (part === "back") {
        // The rear wall, with vertical creases and a darker band under the roof.
        fill(TARP.base, x, y, w, wall);
        for (let cx = 8; cx < w; cx += 17) fill(TARP.dark, x + cx, y, 1, wall);
        for (let cx = 15; cx < w; cx += 17) fill(TARP.light, x + cx, y + 2, 1, wall - 3);
        fill(TARP.dark, x, y, w, 3);
        fill(TARP.seam, x, y + wall - 1, w, 1);
        // The side walls: full-height tarp down each side, creased and shaded darker toward the corner, and above them the slope of the roof.
        for (const left of [true, false]) {
            const edge = left ? x : x + w - side;
            fill(TARP.dark, edge, y, side, h);
            for (let row = 0; row < h; row += 7) fill(TARP.base, left ? edge : edge + 3, y + row, 7, 4);
            fill(TARP.seam, left ? edge + side - 1 : edge, y, 1, h);
            fill(TARP.light, left ? edge + side - 3 : edge + 1, y + wall, 1, h - wall);
        }
        // The ridge pole, and a rope tying the tarp to it.
        fill(TARP.rope, x, y, w, 1);
        for (const rx of [w * 0.25, w * 0.75]) fill(TARP.rope, x + rx, y, 1, 6);
    } else {
        // The near wall: two curtains of tarp either side of the gap, which is the two tiles in the middle, with a flap folded back at each edge.
        const gap = 2 * TILE_SIZE;
        const left = Math.floor((w - gap) / 2);
        const top = h - 9;
        for (const [from, to] of [[0, left], [left + gap, w]] as const) {
            fill(TARP.base, x + from, y + top, to - from, 9);
            fill(TARP.dark, x + from, y + top, to - from, 2);
            fill(TARP.seam, x + from, y + h - 1, to - from, 1);
        }
        for (const edge of [left - 3, left + gap]) {
            fill(TARP.light, x + edge, y + top, 3, 9);
            fill(TARP.dark, x + edge + (edge < w / 2 ? 2 : 0), y + top, 1, 9);
        }
    }
};

/** How fast the father walks in, in pixels a second. */
const FATHER_SPEED = 34;

/** Seconds a cleared pile of rubble pulses for. */
const PULSE = 0.4;
/** How far in front of their feet the hero reaches, in pixels: a near point and a far one, so a thing is found whether they stand flush against it or a step away. */
const REACH = [4, 12] as const;
/** The courtyard at sunrise. The hero walks freely; A speaks to, or clears, what is in front of them. */
export function createWorld(initial: View = VIEW): World {
    const story = createStory();
    let map = courtyard();
    const hero = createMover({ x: START.x * TILE_SIZE, y: START.y * TILE_SIZE, facing: START.facing, assist: 3 });
    let view = initial;
    const makeCamera = (size: View) => createCamera(size, (() => { const t = mapTileSize(map); return { width: t.width * TILE_SIZE, height: t.height * TILE_SIZE }; })());
    let camera = makeCamera(view);
    // The pile that just cleared, pulsing for a moment so the player sees what changed.
    let pulse: { x: number; y: number; left: number } | undefined;
    // The father's walk into the tent, in pixels of the tent's own picture, and a clock for his steps.
    const father = { x: FATHER_STARTS.x, y: FATHER_STARTS.y, facing: "up" as Direction, step: 0 };

    const open = (box: Box) => isOpen(map, box);
    const canEnter = (tx: number, ty: number) => open({ x: tx * TILE_SIZE + 3, y: ty * TILE_SIZE + 12, width: 10, height: 4 });

    /** The pile of rubble that covers a tile, if there is one. */
    const pileAt = (tx: number, ty: number): PlacedObject | undefined =>
        map.objects.find((o) => o.id === "rock_pile" && tx >= o.x && tx < o.x + 2 && ty >= o.y && ty < o.y + 2);

    /** Clears the pile of rubble that covers a tile, if there is one: the pile goes, and one piece joins the sorted heap by the wall. */
    const clear = (tx: number, ty: number): boolean => {
        const pile = pileAt(tx, ty);
        if (!pile) return false;
        const heap = map.objects.find((o) => o.id === "rock_heap" && o.x === HEAP.x && o.y === HEAP.y);
        map = editMap(map, {
            remove: [{ id: "rock_pile", x: pile.x, y: pile.y }, ...(heap ? [{ id: "rock_heap" as const, x: HEAP.x, y: HEAP.y }] : [])],
            add: [{ id: "rock_heap", x: HEAP.x, y: HEAP.y, count: (heap?.count ?? 0) + 1 }]
        });
        pulse = { x: pile.x, y: pile.y, left: PULSE };
        return true;
    };

    /** Whether a tile is the one a character stands on, or the one just above (they are a tile and a half tall). */
    const near = (x: number, y: number, tx: number, ty: number) => tx === x && (ty === y || ty === y - 1);

    /** What A does: the kettle, or a pile of rubble, in front of the hero. */
    const interact = () => {
        for (const reach of REACH) {
            const point = hero.ahead(reach);
            const tx = Math.floor(point.x / TILE_SIZE);
            const ty = Math.floor(point.y / TILE_SIZE);
            if (queryCell(map, tx, ty)?.object === "kettle") return void story.kettle();
            if (near(HUDA.x, HUDA.y, tx, ty)) return void story.huda();
            if (pileAt(tx, ty)) {
                if (story.phase !== "clearing" && story.phase !== "parts") return void story.rubble();
                if (clear(tx, ty)) story.rubble();
                return;
            }
        }
    };

    /** The inside of the tent: its room centred in the picture, the family in it and, once he has come in, the father. */
    const drawTent = (ctx: Ctx) => {
        const size = mapTileSize(tentInterior);
        const ox = Math.floor((view.width - size.width * TILE_SIZE) / 2);
        const oy = Math.floor((view.height - size.height * TILE_SIZE) / 2);
        const drawables = mapDrawables(tentInterior, THEME);
        drawRaster(ctx, drawables.ground, ox, oy);
        const w = size.width * TILE_SIZE;
        const h = size.height * TILE_SIZE;
        drawTarp(ctx, ox, oy, w, h, "back");
        const at = (look: object, facing: Direction, x: number, y: number, legs: ReturnType<typeof legPoseOf>) => (c: Ctx) => {
            const sprite = frame(look, facing, legs);
            drawRaster(c, sprite, ox + x + Math.floor((TILE_SIZE - sprite.width) / 2), oy + y - 8);
        };
        const tile = (p: { x: number; y: number }) => [p.x * TILE_SIZE, p.y * TILE_SIZE] as const;
        const walking = legPoseOf({ x: father.x, y: father.y, facing: father.facing, moving: story.fatherEntering });
        const cast = [
            ...(story.fatherIn ? [{ sortY: father.y + TILE_SIZE, draw: at(FATHER_LOOK, father.facing, father.x, father.y, walking) }] : []),
            { sortY: (TENT_CAST.mother.y + 1) * TILE_SIZE, draw: at(MOTHER_LOOK, "down", ...tile(TENT_CAST.mother), "neutral") },
            { sortY: (TENT_CAST.lina.y + 1) * TILE_SIZE, draw: at(SISTER_LOOKS[0]!, "down", ...tile(TENT_CAST.lina), "neutral") },
            { sortY: (TENT_CAST.sister.y + 1) * TILE_SIZE, draw: at(SISTER_LOOKS[1]!, "down", ...tile(TENT_CAST.sister), "neutral") },
            { sortY: (TENT_CAST.nour.y + 1) * TILE_SIZE, draw: at(nour, "down", ...tile(TENT_CAST.nour), "neutral") },
            ...drawables.standing.map((d) => ({ sortY: d.sortY, draw: (c: Ctx) => drawRaster(c, d.raster, ox + d.x, oy + d.y) }))
        ].sort((a, b) => a.sortY - b.sortY);
        for (const thing of cast) thing.draw(ctx);
        drawTarp(ctx, ox, oy, w, h, "front");
    };

    const scene = (game: Game<Ctx>): Scene<Ctx> => ({
        enter() {
            camera.follow(hero.x + TILE_SIZE / 2, hero.y + TILE_SIZE / 2);
        },
        update(dt) {
            story.update(dt);
            if (story.fatherEntering) {
                // Walk to the next point of the path; at the last one he stands facing the mother.
                const goal = FATHER_PATH[father.step];
                if (goal) {
                    const dx = goal.x - father.x;
                    const dy = goal.y - father.y;
                    const move = FATHER_SPEED * dt;
                    father.facing = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? "left" : "right") : "up";
                    if (Math.hypot(dx, dy) <= move) {
                        father.x = goal.x;
                        father.y = goal.y;
                        father.step += 1;
                    } else {
                        father.x += (dx / Math.hypot(dx, dy)) * move;
                        father.y += (dy / Math.hypot(dx, dy)) * move;
                    }
                } else {
                    father.facing = "up";
                    story.fatherArrived();
                }
            }
            if (story.phase === "walk" && hero.x < YARD_EDGE * TILE_SIZE) story.arrive();
            if (pulse && (pulse.left -= dt) <= 0) pulse = undefined;
            if (game.input.wasPressed("start")) story.toggleMap();
            if (story.mapOpen) {
                // The map is open: the hero waits, A chooses the house, B shuts it again.
                hero.step(dt, null, open);
                if (game.input.wasPressed("a")) story.markHouse();
                if (game.input.wasPressed("b")) story.toggleMap();
            } else if (story.busy) {
                // Talking: A moves the text on, up and down choose, and the hero stands still.
                hero.step(dt, null, open);
                if (game.input.wasPressed("up")) story.dialogue.move(-1);
                if (game.input.wasPressed("down")) story.dialogue.move(1);
                if (game.input.wasPressed("a")) story.dialogue.advance();
            } else {
                hero.step(dt, game.input.heldDirection(), open, game.input.isDown("b") ? 2 : 1);
                if (game.input.wasPressed("a")) interact();
            }
            camera.follow(hero.x + TILE_SIZE / 2, hero.y + TILE_SIZE / 2);
        },
        render(ctx) {
            ctx.fillStyle = "#1e1e2e";
            ctx.fillRect(0, 0, view.width, view.height);
            if (story.phase === "tent") return drawTent(ctx);
            const drawables = mapDrawables(map, THEME);
            drawRaster(ctx, drawables.ground, -camera.x, -camera.y);
            if (pulse) {
                ctx.fillStyle = `rgba(255, 244, 200, ${(pulse.left / PULSE) * 0.7})`;
                ctx.fillRect(pulse.x * TILE_SIZE - camera.x, pulse.y * TILE_SIZE - camera.y, 2 * TILE_SIZE, 2 * TILE_SIZE);
            }
            // Everything that stands is drawn back to front by the line it stands on, so a wall covers a character behind it and a character in
            // front covers the wall. Characters are a tile and a half tall, so they stand 8 px above their tile, and are centred on it.
            const character = (look: object, facing: Direction, x: number, y: number, legs: ReturnType<typeof legPoseOf>) => (c: Ctx) => {
                const sprite = frame(look, facing, legs);
                drawRaster(c, sprite, x - camera.x + Math.floor((TILE_SIZE - sprite.width) / 2), y - camera.y - 8);
            };
            const things: { sortY: number; draw: (c: Ctx) => void }[] = [
                ...drawables.standing.map((d) => ({ sortY: d.sortY, draw: (c: Ctx) => drawRaster(c, d.raster, d.x - camera.x, d.y - camera.y) })),
                { sortY: (HUDA.y + 1) * TILE_SIZE, draw: character(HUDA_LOOK, "down", HUDA.x * TILE_SIZE, HUDA.y * TILE_SIZE, "neutral") },
                { sortY: (SALMA.y + 1) * TILE_SIZE, draw: character(salma, "down", SALMA.x * TILE_SIZE, SALMA.y * TILE_SIZE, "neutral") },
                { sortY: hero.y + TILE_SIZE, draw: character(nour, hero.facing, hero.x, hero.y, legPoseOf(hero)) }
            ].sort((a, b) => a.sortY - b.sortY);
            for (const thing of things) thing.draw(ctx);
            // The light of early morning, warm and fading as the day goes on.
            const warmth = Math.max(0, 0.28 - (story.clock.hour - 6) * 0.12);
            if (warmth > 0) {
                ctx.fillStyle = `rgba(255, 170, 90, ${warmth})`;
                ctx.fillRect(0, 0, view.width, view.height);
            }
        }
    });

    const game = createGame<Ctx>({ scene });
    return {
        game,
        story,
        map: () => map,
        canEnter,
        resize(next) {
            view = next;
            camera = makeCamera(next);
            camera.follow(hero.x + TILE_SIZE / 2, hero.y + TILE_SIZE / 2);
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
