import { buildAvatar, buildMap, editMap, mapTileSize, queryCell, tileAt, TILE_SIZE, type Raster, type TileMap } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { createCamera, createGame, createWalker, isWalkable, legPoseOf, neighbor, type Direction, type Game, type Scene } from "@ragtechdev/pixel-engine";
import { courtyard, RUBBLE, SALMA, START } from "./maps.ts";
import { createStory, type Story } from "./story.ts";

/** The picture is 10 by 9 tiles, the resolution of a classic handheld's screen. */
export const VIEW = { width: 160, height: 144 } as const;

type Ctx = CanvasRenderingContext2D;

export interface World {
    readonly game: Game<Ctx>;
    readonly story: Story;
    /** The map as it is now: it changes as rubble is cleared. */
    readonly map: () => TileMap;
    /** Whether the hero can step onto a tile right now. */
    readonly canEnter: (tx: number, ty: number) => boolean;
    readonly hero: { readonly tx: number; readonly ty: number; readonly facing: Direction };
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

const pixels = (map: TileMap) => {
    const tiles = mapTileSize(map);
    return { width: tiles.width * TILE_SIZE, height: tiles.height * TILE_SIZE };
};

/** Seconds a cleared piece of rubble pulses for. */
const PULSE = 0.4;

/** The courtyard at sunrise. The hero walks a tile at a time; A speaks to, or clears, what is in front of them. */
export function createWorld(): World {
    const story = createStory();
    let map = courtyard();
    let ground = buildMap(map);
    const walker = createWalker({ x: START.x, y: START.y, facing: START.facing });
    const camera = createCamera(VIEW, pixels(map));
    // The tile that just cleared, pulsing for a moment so the player sees what changed.
    let pulse: { x: number; y: number; left: number } | undefined;
    // A press of A in the middle of a step is kept until the step ends, so it is never lost.
    let wantsInteract = false;

    // Rubble and the kettle are on the ground, so the map lets you walk over them. Here they stand in the way: rubble blocks the path until it
    // is cleared, and you speak to the kettle instead of stepping on it.
    const canEnter = (x: number, y: number) =>
        isWalkable(map, x, y, { doors: true }) &&
        tileAt(map, x, y) !== "rubble" &&
        queryCell(map, x, y)?.object !== "kettle" &&
        !(x === SALMA.x && y === SALMA.y);

    /** Clears the block of rubble that covers a tile, if there is any: the ground becomes path. */
    const clear = (tx: number, ty: number): boolean => {
        if (tileAt(map, tx, ty) !== "rubble") return false;
        const size = map.tileset.blockSize;
        const bx = Math.floor(tx / size);
        const by = Math.floor(ty / size);
        const to = RUBBLE[map.rows[by][bx]];
        if (!to) return false;
        map = editMap(map, { blocks: [{ x: bx, y: by, block: to }] });
        ground = buildMap(map);
        pulse = { x: bx * size, y: by * size, left: PULSE };
        return true;
    };

    /** What A does: the kettle, or a piece of rubble, in front of the hero or under their feet. */
    const interact = () => {
        const front = neighbor(walker.tx, walker.ty, walker.facing);
        for (const spot of [front, { x: walker.tx, y: walker.ty }]) {
            if (queryCell(map, spot.x, spot.y)?.object === "kettle") return void story.tea();
        }
        if (tileAt(map, front.x, front.y) === "rubble" && story.phase === "tea") return void story.rubble();
        if (clear(front.x, front.y)) story.rubble();
    };

    const scene = (game: Game<Ctx>): Scene<Ctx> => ({
        enter() {
            camera.setBounds(pixels(map));
            camera.follow(walker.x + TILE_SIZE / 2, walker.y + TILE_SIZE / 2);
        },
        update(dt) {
            story.update(dt);
            if (pulse && (pulse.left -= dt) <= 0) pulse = undefined;
            if (story.busy) {
                // Talking: A moves the text on, up and down choose, and the hero stands still.
                if (game.input.wasPressed("up")) story.dialogue.move(-1);
                if (game.input.wasPressed("down")) story.dialogue.move(1);
                if (game.input.wasPressed("a")) story.dialogue.advance();
            } else {
                const direction = game.input.heldDirection();
                if (direction) walker.walk(direction, canEnter);
                if (game.input.wasPressed("a")) wantsInteract = true;
                if (wantsInteract && !walker.moving) {
                    wantsInteract = false;
                    interact();
                }
            }
            walker.update(dt);
            camera.follow(walker.x + TILE_SIZE / 2, walker.y + TILE_SIZE / 2);
        },
        render(ctx) {
            ctx.fillStyle = "#1e1e2e";
            ctx.fillRect(0, 0, VIEW.width, VIEW.height);
            drawRaster(ctx, ground, -camera.x, -camera.y);
            if (pulse) {
                ctx.fillStyle = `rgba(255, 244, 200, ${(pulse.left / PULSE) * 0.7})`;
                ctx.fillRect(pulse.x * TILE_SIZE - camera.x, pulse.y * TILE_SIZE - camera.y, 2 * TILE_SIZE, 2 * TILE_SIZE);
            }
            // Characters are a tile and a half tall, so they stand 8 px above their tile, and are centred on it.
            const stand = (look: object, facing: Direction, x: number, y: number, legs: ReturnType<typeof legPoseOf>) => {
                const sprite = frame(look, facing, legs);
                drawRaster(ctx, sprite, x - camera.x + Math.floor((TILE_SIZE - sprite.width) / 2), y - camera.y - 8);
            };
            stand(salma, "down", SALMA.x * TILE_SIZE, SALMA.y * TILE_SIZE, "neutral");
            stand(nour, walker.facing, walker.x, walker.y, legPoseOf(walker));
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
            get tx() {
                return walker.tx;
            },
            get ty() {
                return walker.ty;
            },
            get facing() {
                return walker.facing;
            }
        }
    };
}
