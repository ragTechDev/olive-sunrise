import { buildAvatar, mapDrawables, queryCell, tileAt, editMap, TILE_SIZE, mapTileSize, type Box, type Raster, type TileMap } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { createCamera, createGame, createMover, isOpen, legPoseOf, type Direction, type Game, type Scene } from "@ragtechdev/pixel-engine";
import { courtyard, RUBBLE, SALMA, START, THEME } from "./maps.ts";
import { createStory, type Story } from "./story.ts";

/** The picture is 10 by 9 tiles, the resolution of a classic handheld's screen. */
export const VIEW = { width: 160, height: 144 } as const;

type Ctx = CanvasRenderingContext2D;

export interface World {
    readonly game: Game<Ctx>;
    readonly story: Story;
    /** The map as it is now: it changes as rubble is cleared. */
    readonly map: () => TileMap;
    /** Whether the hero's feet fit on a tile right now. */
    readonly canEnter: (tx: number, ty: number) => boolean;
    /** Where the hero is, in pixels and in tiles (the tile their feet are on). */
    readonly hero: { readonly x: number; readonly y: number; readonly tx: number; readonly ty: number; readonly facing: Direction };
}

// One avatar per way of facing and frame of the walk, built the first time it is needed. Nour and Salma are placeholders: change their
// looks here (see the Avatars page in the docs).
const orientation = { up: "back", down: "front", left: "left", right: "right" } as const;
const nour = {};
const salma = { clothesColor: "orange", hairColor: "black" } as const;
const frames = new Map<string, Raster>();
const frame = (look: object, facing: Direction, legPose: ReturnType<typeof legPoseOf>): Raster => {
    const key = `${JSON.stringify(look)}:${facing}:${legPose}`;
    let raster = frames.get(key);
    if (!raster) frames.set(key, (raster = buildAvatar({ ...look, headOrientation: orientation[facing], legPose })));
    return raster;
};

/** Seconds a cleared piece of rubble pulses for. */
const PULSE = 0.4;
/** How far in front of their feet the hero reaches, in pixels: a near point and a far one, so a thing is found whether they stand flush against it or a step away. */
const REACH = [4, 12] as const;
/** Things lying on the ground that the map lets you walk over, but a person would walk round. */
const LITTLE = new Set(["kettle", "laptop_off"]);

/** What stands in the hero's way besides the map's own walls: rubble that is not cleared, and the little things on the ground. */
function extraBoxes(map: TileMap): Box[] {
    const block = map.tileset.blockSize * TILE_SIZE;
    const boxes: Box[] = [];
    map.rows.forEach((row, by) => [...row].forEach((ch, bx) => RUBBLE[ch] && boxes.push({ x: bx * block, y: by * block, width: block, height: block })));
    for (const o of map.objects) if (LITTLE.has(o.id)) boxes.push({ x: o.x * TILE_SIZE, y: o.y * TILE_SIZE, width: TILE_SIZE, height: TILE_SIZE });
    return boxes;
}

/** The courtyard at sunrise. The hero walks freely; A speaks to, or clears, what is in front of them. */
export function createWorld(): World {
    const story = createStory();
    let map = courtyard();
    let extras = extraBoxes(map);
    const hero = createMover({ x: START.x * TILE_SIZE, y: START.y * TILE_SIZE, facing: START.facing, assist: 3 });
    const camera = createCamera(VIEW, (() => { const t = mapTileSize(map); return { width: t.width * TILE_SIZE, height: t.height * TILE_SIZE }; })());
    // The block that just cleared, pulsing for a moment so the player sees what changed.
    let pulse: { x: number; y: number; left: number } | undefined;

    const open = (box: Box) => isOpen(map, box, extras);
    const canEnter = (tx: number, ty: number) => open({ x: tx * TILE_SIZE + 3, y: ty * TILE_SIZE + 12, width: 10, height: 4 });

    /** Clears the block of rubble that covers a tile, if there is any: the ground becomes path. */
    const clear = (tx: number, ty: number): boolean => {
        if (tileAt(map, tx, ty) !== "rubble") return false;
        const size = map.tileset.blockSize;
        const bx = Math.floor(tx / size);
        const by = Math.floor(ty / size);
        const to = RUBBLE[map.rows[by][bx]];
        if (!to) return false;
        map = editMap(map, { blocks: [{ x: bx, y: by, block: to }] });
        extras = extraBoxes(map);
        pulse = { x: bx * size, y: by * size, left: PULSE };
        return true;
    };

    /** What A does: the kettle, or a piece of rubble, in front of the hero. */
    const interact = () => {
        for (const reach of REACH) {
            const point = hero.ahead(reach);
            const tx = Math.floor(point.x / TILE_SIZE);
            const ty = Math.floor(point.y / TILE_SIZE);
            if (queryCell(map, tx, ty)?.object === "kettle") return void story.tea();
            if (tileAt(map, tx, ty) === "rubble") {
                if (story.phase === "tea") return void story.rubble();
                if (clear(tx, ty)) story.rubble();
                return;
            }
        }
    };

    const scene = (game: Game<Ctx>): Scene<Ctx> => ({
        enter() {
            camera.follow(hero.x + TILE_SIZE / 2, hero.y + TILE_SIZE / 2);
        },
        update(dt) {
            story.update(dt);
            if (pulse && (pulse.left -= dt) <= 0) pulse = undefined;
            if (story.busy) {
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
            ctx.fillRect(0, 0, VIEW.width, VIEW.height);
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
                { sortY: (SALMA.y + 1) * TILE_SIZE, draw: character(salma, "down", SALMA.x * TILE_SIZE, SALMA.y * TILE_SIZE, "neutral") },
                { sortY: hero.y + TILE_SIZE, draw: character(nour, hero.facing, hero.x, hero.y, legPoseOf(hero)) }
            ].sort((a, b) => a.sortY - b.sortY);
            for (const thing of things) thing.draw(ctx);
            // The light of early morning, warm and fading as the day goes on.
            const warmth = Math.max(0, 0.28 - (story.clock.hour - 6) * 0.12);
            if (warmth > 0) {
                ctx.fillStyle = `rgba(255, 170, 90, ${warmth})`;
                ctx.fillRect(0, 0, VIEW.width, VIEW.height);
            }
        }
    });

    const game = createGame<Ctx>({ scene });
    return {
        game,
        story,
        map: () => map,
        canEnter,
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
