// What is drawn each frame, back to front: the ground, the tent walls, everything that stands (sorted by the line it stands on), the
// hand-overs and the fade.
import {
    avatarEatCycle,
    avatarHandPoint,
    avatarShadow,
    buildHeldObject,
    buildDarkness,
    buildGlow,
    buildIcon,
    buildTentWalls,
    burningObjects,
    tentBox,
    buildSceneShadows,
    flameAt,
    mapDrawables,
    placeAvatar,
    SHADOW_ALPHA,
    setLight,
    TILE_SIZE,
    toVariant,
    trimRaster,
    type AvatarConfig,
    type Light,
    type Raster
} from "@ragtechdev/pixel-sprites";
import { drawRaster, paintRaster } from "@ragtechdev/pixel-sprites/canvas";
import { legPoseOf, type Direction } from "@ragtechdev/pixel-engine";
import { SALMA_LOOK } from "../npcs/index.ts";
import { NOUR_LOOK } from "../player/index.ts";
import { DUSK } from "../systems/day-clock/tuning.ts";
import { theme } from "../theme.ts";
import { inHand, small, whole } from "./item-art.ts";
import { campGround } from "./camp-ground.ts";
import { CARDBOARD, DOORS, ROOM, THEME } from "../places/index.ts";
import { GAIN_SECONDS, MAP_FADE, standing } from "../world/constants.ts";
import { markOf } from "./marks.ts";
import { bodyLook, handkerchief } from "./body.ts";
import { ambientAt, flameLevel, flickered, lampsOf } from "./lamps.ts";
import { skyTint, sunAt } from "./sun.ts";
import { openingShot } from "../chapters/ch1/opening/tent/choreography.ts";
import { scribbleLook } from "../chapters/ch1/opening/copy/choreography.ts";
import { STROKE_SECONDS } from "../chapters/ch1/opening/copy/tuning.ts";
import { COPY_SEATS } from "../places/index.ts";
import { lookOf } from "../world/people.ts";
import { here, inside } from "../world/rooms.ts";
import { mapSize, type Runtime } from "../world/runtime.ts";
import type { Ctx } from "../world/types.ts";

/** A thing that stands, as the scene shadows see it. */
type Caster = { raster: Raster; x: number; y: number; depth: number; casts: boolean };

/** The sun's shadows on the things that stand, kept from one frame to the next while nothing that stands has moved and the sun is where it was. */
let still: { key: string; onCaster: readonly (Raster | undefined)[] } | undefined;

/**
 * The shadows the sun throws on things (a person on a tent, a tent on a box), added to `overlays`, one list for each caster. The things that
 * never move are worked out once for each place of the sun; each frame adds only what the people do, and only near them, because the work
 * grows with the pixels to be lit and the things in the way.
 */
function sunShadows(casters: Caster[], statics: number, light: Light, showHero: boolean, overlays: { raster: Raster; alpha: number }[][]) {
    const alpha = SHADOW_ALPHA + 0.1;
    const width = ROOM.width;
    const height = ROOM.height;
    const key = `${light.azimuth},${light.elevation}|${casters
        .slice(0, statics)
        .map((c) => `${c.x},${c.y},${c.raster.width}`)
        .join(";")}`;
    if (!still || still.key !== key) {
        still = {
            key,
            onCaster: buildSceneShadows({ width, height, sun: light, ground: false, casters: casters.slice(0, statics) }).onCaster
        };
    }
    still!.onCaster.forEach((r, i) => r && overlays[i].push({ raster: r, alpha }));
    // Only Nour (the last of the casters, when she is shown) throws and takes these shadows as she moves: the neighbours have the shadow on the ground
    // and no more. With a crowd the work grew past a frame, and shadows that came and went on a tent or a pot as people passed it looked like flicker.
    const hero = casters.length - 1;
    if (showHero === false || hero < statics) return;
    const REACH = 120; // a tent's shadow is about this long at the lowest sun
    const near = casters
        .map((c, i) => i)
        .filter(
            (i) =>
                i < statics &&
                Math.abs(casters[hero].x - casters[i].x - casters[i].raster.width / 2) < REACH + casters[i].raster.width / 2 &&
                Math.abs(casters[hero].y - casters[i].y) < REACH + casters[i].raster.height
        );
    const order = [...near, hero];
    // Nour shades the things and the things shade Nour.
    const first = buildSceneShadows({
        width,
        height,
        sun: light,
        ground: false,
        casters: order.map((i) => ({ ...casters[i], casts: i >= statics }))
    }).onCaster;
    const second = buildSceneShadows({
        width,
        height,
        sun: light,
        ground: false,
        casters: order.map((i) => ({ ...casters[i], casts: i < statics && casters[i].casts, receives: i >= statics }))
    }).onCaster;
    order.forEach((i, n) => {
        if (first[n]) overlays[i].push({ raster: first[n]!, alpha });
        if (second[n]) overlays[i].push({ raster: second[n]!, alpha });
    });
}

/** The size, in game pixels, of each block of the mosaic of the outdoors behind a tent. */
const BLOCK = 3;
const backdrops = new Map<string, CanvasImageSource | null>();

/**
 * The camp round the tent Nour is in, as seen from above and out of focus, for the space round the room: a mosaic of big hard-edged
 * blocks, in the camp's own colours (the kit's 2-bit colour turns it grey and the tents unreadable). It is made once for each tent and window size,
 * and does not show the people or the sun.
 */
function backdrop(rt: Runtime): CanvasImageSource | undefined {
    const { place, view } = rt;
    const key = `${place}:${view.width}x${view.height}`;
    const kept = backdrops.get(key);
    if (kept !== undefined) return kept ?? undefined;
    let made: CanvasImageSource | null = null;
    try {
        const door = DOORS.find((d) => d.to === place);
        const campMap = rt.maps.camp;
        if (door && typeof OffscreenCanvas !== "undefined") {
            const tent = campMap.tents.find((t) => t.x === door.tent.x && t.y === door.tent.y);
            const size = tent ? tentBox(tent.config) : { width: 4, height: 3 };
            const camp = mapSize(campMap);
            const centre = { x: (door.tent.x + size.width / 2) * TILE_SIZE, y: (door.tent.y + size.height / 2) * TILE_SIZE };
            const left = Math.max(0, Math.min(centre.x - view.width / 2, camp.width - view.width));
            const top = Math.max(0, Math.min(centre.y - view.height / 2, camp.height - view.height));
            const small = new OffscreenCanvas(Math.ceil(view.width / BLOCK), Math.ceil(view.height / BLOCK));
            const g = small.getContext("2d");
            if (g) {
                const things = { ...mapDrawables(campMap, THEME, undefined, { edges: "soft" }), ground: campGround(campMap) };
                const at = 1 / BLOCK;
                drawRaster(g as unknown as Ctx, things.ground, -left * at, -top * at, at);
                for (const d of [...things.standing].sort((a, b) => a.sortY - b.sortY)) {
                    drawRaster(g as unknown as Ctx, d.raster, (d.x - left) * at, (d.y - top) * at, at);
                }
                sepia(g, small.width, small.height);
                made = small;
            }
        }
    } catch {
        made = null; // no canvas to make it with (a test's stand-in): the plain page colour shows
    }
    backdrops.set(key, made);
    return made ?? undefined;
}

/** Turns a small picture sepia, in place: the usual brown tint of each pixel's own colour, so the light and dark of it stay. */
function sepia(g: OffscreenCanvasRenderingContext2D, width: number, height: number) {
    const image = g.getImageData(0, 0, width, height);
    const d = image.data;
    for (let i = 0; i < d.length; i += 4) {
        const [r, gr, b] = [d[i], d[i + 1], d[i + 2]];
        d[i] = Math.min(255, 0.393 * r + 0.769 * gr + 0.189 * b);
        d[i + 1] = Math.min(255, 0.349 * r + 0.686 * gr + 0.168 * b);
        d[i + 2] = Math.min(255, 0.272 * r + 0.534 * gr + 0.131 * b);
    }
    g.putImageData(image, 0, 0);
}

/** A cup of tea at avatar scale, cut to its own size (the kit's cup at 8 pixels a tile, its empty edge trimmed). */
const teaCup = buildHeldObject("cup", THEME);
/** Huda's kettle at avatar scale, for Nour to carry to Yousef. */
const carriedKettle = buildHeldObject("kettle", THEME);
/** Sami's battery, for Nour to carry to Mazen's station. */
const carriedBattery = buildHeldObject("battery", THEME);
/** Her phone, small enough for a hand: the kit's smartphone icon at avatar scale. */
const carriedPhone = trimRaster(toVariant(buildIcon("smartphone"), { size: 8 }));
/** The bread her mother passes Nour in the morning, in the air and in her hands while she eats. */
const carriedBread = buildHeldObject("bread", THEME);
const carriedBag = buildHeldObject("sack", THEME);
/** A piece of cardboard lying on the ground, to be found, and the pencil Amal lends. */
const groundCardboard = whole("cardboard");
const heldPencil = whole("pencil");
/** Huda's own map, open on the table, small enough to lie in front of her seat. */
const tableMap = trimRaster(toVariant(buildIcon("willage_map"), { size: 8 }));

/**
 * Nour at work on the rubble: her hands go out and back, over and over, and her eyes close and open with the effort (a sweatdrop shows over
 * her head). A stroke takes 0.9 of a second: hands out for the first half, back for the rest, the eyes shut at the end of each stroke.
 */
const workLook = (time: number) => {
    const phase = (time % 0.9) / 0.9;
    return { ...NOUR_LOOK, armPose: phase < 0.5 ? "work" : "reach", eyePose: phase > 0.55 && phase < 0.85 ? "closed" : "open" };
};

/** The camp's door to the family tent: where the opening shot comes to rest. */
const FAMILY_DOOR = DOORS.find((d) => d.to === "tent")!;
const FOCUS = { x: FAMILY_DOOR.tile.x * TILE_SIZE, y: (FAMILY_DOOR.tile.y - 1) * TILE_SIZE };

/** One frame: the opening shot while it runs (see `opening.ts`), the room Nour is in after it. */
export function render(rt: Runtime, ctx: Ctx) {
    const seconds = rt.story.openingTime;
    const { view, overlay } = rt;
    if (seconds === undefined) {
        if (overlay) overlay.canvas.style.display = "none";
        return renderRoom(rt, ctx, true);
    }
    // The world steps 60 times a second, but the screen may not: slide on from the last step by the time since, so the pan is even.
    const since = rt.updatedAt > 0 && typeof performance !== "undefined" ? Math.min((performance.now() - rt.updatedAt) / 1000, 1 / 60) : 0;
    const shot = openingShot(seconds + since, mapSize(rt.maps.camp), FOCUS, view);
    const target = shot.place === "camp" ? (overlay?.ctx ?? ctx) : ctx;
    if (overlay) overlay.canvas.style.display = shot.place === "camp" ? "block" : "none";
    if (shot.place === "camp" && shot.dark >= 1) {
        // Wholly dark (the opening's first moment, or the wait for the sea's pictures): there is nothing to see, so nothing is drawn but the dark,
        // and the page can appear at once.
    } else if (shot.place === "camp") {
        // The camp, seen from above without Nour: the middle of the picture is the shot's point, magnified round it. On the fine canvas the
        // camera can sit anywhere; on the plain one it moves in whole canvas pixels so the tiles do not snap at different moments.
        const snap = (v: number) => (overlay ? v : Math.round(v * shot.zoom) / shot.zoom);
        const camera = { x: snap(shot.x - view.width / 2), y: snap(shot.y - view.height / 2) } as Runtime["camera"];
        const camp: Runtime = { ...rt, place: "camp", map: rt.maps.camp, camera };
        target.save();
        if (overlay) {
            target.setTransform(overlay.scale, 0, 0, overlay.scale, 0, 0);
            target.imageSmoothingEnabled = false;
            target.clearRect(0, 0, view.width, view.height);
        }
        target.translate(view.width / 2, view.height / 2);
        target.scale(shot.zoom, shot.zoom);
        target.translate(-view.width / 2, -view.height / 2);
        renderRoom(camp, target, false);
        target.restore();
    } else {
        renderRoom(rt, ctx, true);
    }
    if (shot.dark > 0) {
        target.save();
        if (overlay && shot.place === "camp") target.setTransform(overlay.scale, 0, 0, overlay.scale, 0, 0);
        target.fillStyle = `rgba(43, 29, 18, ${Math.min(1, shot.dark)})`;
        target.fillRect(0, 0, view.width, view.height);
        target.restore();
    }
}

/** How many rooms are still being drawn once, ahead of time (see `warmRooms`). */
let warming = 0;

/** Whether the rooms are still being drawn ahead of time: the opening waits for them, like it does for the sea. */
export const roomsWarming = (): boolean => warming > 0;

/**
 * Draws each tent once off-screen while the game loads, one a turn between the browser's other work. The first time a tent is drawn it makes
 * the blurred camp behind it, the lantern's glow and darkness and every shadow, which takes long enough to be seen as a stall: when the
 * opening was skipped it came just as Lina began to speak, and her words stopped after the first for a second or two. Done now, in the dark,
 * the first real picture of the tent is as quick as any other.
 */
export function warmRooms(rt: Runtime) {
    if (typeof OffscreenCanvas === "undefined") return;
    const { view } = rt;
    for (const place of ["tent", "blue", "school", "medical"] as const) {
        warming += 1;
        const timer = setTimeout(() => {
            try {
                const g = new OffscreenCanvas(view.width, view.height).getContext("2d");
                if (g) renderRoom({ ...rt, place, map: rt.maps[place], view }, g as unknown as Ctx, true);
            } catch {
                // no canvas to draw on (a test's stand-in): nothing to warm
            } finally {
                warming -= 1;
            }
        }, 0);
        (timer as { unref?: () => void }).unref?.();
    }
}

/** The line someone stands on, for drawing back to front: their feet, or, sitting or lying, the place they rest on (Nour behind Rana is drawn behind her). */
export const lineOf = (m: { y: number; def: { rest?: { y: number }; look: object } }): number =>
    standing(m.def.look) || !m.def.rest ? m.y + TILE_SIZE : m.y + m.def.rest.y;

/**
 * Where the picture is larger than the room (a tall phone in the yard, a wide window), the ground carries on past the edge as its own mirror image,
 * so the edge melts into more of the same ground, and no bare olive shows. The mirror meets the real ground seamlessly along the edge.
 */
function groundBeyond(ctx: Ctx, ground: Raster, camera: { x: number; y: number }, view: { width: number; height: number }) {
    const { width: w, height: h } = ground;
    if (camera.x >= 0 && camera.y >= 0 && camera.x + view.width <= w && camera.y + view.height <= h) return;
    const image = paintRaster(ground);
    ctx.imageSmoothingEnabled = false;
    for (let ky = Math.floor(camera.y / h); ky <= Math.floor((camera.y + view.height - 1) / h); ky += 1) {
        for (let kx = Math.floor(camera.x / w); kx <= Math.floor((camera.x + view.width - 1) / w); kx += 1) {
            if (kx === 0 && ky === 0) continue;
            const flipX = Math.abs(kx) % 2 === 1;
            const flipY = Math.abs(ky) % 2 === 1;
            const c = ctx as unknown as CanvasRenderingContext2D;
            c.save();
            c.translate(kx * w - camera.x + (flipX ? w : 0), ky * h - camera.y + (flipY ? h : 0));
            c.scale(flipX ? -1 : 1, flipY ? -1 : 1);
            c.drawImage(image as CanvasImageSource, 0, 0, w, h);
            c.restore();
        }
    }
}

function renderRoom(rt: Runtime, ctx: Ctx, showHero: boolean) {
    // The camera sits on whole pixels, so the people are drawn on them too: a person at a fraction of a pixel would wobble against the ground.
    const { story, toss, hero, camera, view, place, map, time } = rt;
    ctx.fillStyle = theme.page; // earth brown, round the room, the same as the page
    ctx.fillRect(0, 0, view.width, view.height);
    // Inside a tent the page round the room is the outdoors it stands in, as a slightly blurred sepia mosaic, and as dim as the hour.
    const blurred = inside(place) ? backdrop(rt) : undefined;
    if (blurred) {
        const smoothing = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = true; // a slight blur: the blocks of the mosaic melt a little into each other
        ctx.drawImage(blurred, 0, 0, view.width, view.height);
        ctx.imageSmoothingEnabled = smoothing;
        ctx.fillStyle = `rgba(43, 29, 18, ${ambientAt(story.clock.hour) * 0.8})`;
        ctx.fillRect(0, 0, view.width, view.height);
    }
    // The sun lights the art (a highlight on the edges that face it) and, outdoors while it is up, throws a shadow from everything that stands.
    const sun = sunAt(story.clock.hour);
    setLight(sun.light);
    const shadowed = sun.up && !inside(place);
    // Tent City has a sea down its east side: the kit draws the shore (wet sand, foam, shallows) where the water meets the land.
    const drawables = mapDrawables(map, THEME, undefined, {
        edges: "soft",
        light: shadowed ? sun.light : undefined
    });
    const ground = place === "camp" ? campGround(map, time) : drawables.ground;
    if (!inside(place)) groundBeyond(ctx, ground, camera, view);
    drawRaster(ctx, ground, -camera.x, -camera.y);
    // The look she has this moment, before the shadows, which are cast by it.
    const nourBody = showHero ? bodyLook(story.body, hero.moving) : undefined;
    const heroFacing = nourBody?.facing ?? hero.facing;
    const heroPose = !showHero
        ? NOUR_LOOK
        : story.bedStage === "lie"
          ? { ...NOUR_LOOK, bodyPose: "lie", lieSide: "left", eyePose: "closed" }
          : story.body.fainted
            ? { ...NOUR_LOOK, ...nourBody?.look }
            : rt.work
              ? workLook(rt.time)
              : toss.flight?.item === "map" && !rt.mapFlying
                ? { ...NOUR_LOOK, emote: "idea" }
                : story.copying === "work"
                  ? { ...NOUR_LOOK, ...scribbleLook(rt.time, 0) }
                  : story.eating
                    ? {
                          ...NOUR_LOOK,
                          ...avatarEatCycle[Math.floor(rt.time * 3) % avatarEatCycle.length],
                          armPose: "carry",
                          armSide: "right"
                      }
                    : story.carrying || story.held.length || story.offering.length || (rt.itemFlying && rt.itemFlying !== "bundle")
                      ? { ...NOUR_LOOK, armPose: "carry", armSide: "right" }
                      : { ...NOUR_LOOK, ...nourBody?.look };
    // Drained, her face is blue whatever she is doing.
    const heroLook = showHero && story.body.wear === "drained" ? { ...heroPose, complexion: "blue" as const } : heroPose;
    if (shadowed) {
        // Shadows lie on the ground, under everything that stands and walks.
        ctx.globalAlpha = SHADOW_ALPHA;
        for (const shadow of drawables.shadows) drawRaster(ctx, shadow.raster, shadow.x - camera.x, shadow.y - camera.y);
        const cast = (look: object, facing: Direction, x: number, y: number, rest?: { x: number; y: number }) => {
            const shadow = avatarShadow(look as AvatarConfig, facing, sun.light, "neutral", rest);
            if (shadow) drawRaster(ctx, shadow.raster, Math.floor(x) - camera.x + shadow.x, Math.floor(y) - camera.y + shadow.y);
        };
        for (const m of here(rt)) cast(lookOf(rt, m), m.facing, m.x, m.y, m.def.rest);
        if (showHero) cast(heroLook, heroFacing, hero.x, hero.y);
        if (place === "house" && rt.salma) cast(SALMA_LOOK, rt.salma.facing, rt.salma.x, rt.salma.y);
        ctx.globalAlpha = 1;
    }
    // Everything that stands, and walks, as a cut-out with a place on the floor: it throws its shadow on the ground, on the wall behind it and
    // on whatever stands near it. Outdoors the sun throws it (the ground already has its own); indoors each lantern does.
    const burning = new Set(burningObjects(map).map((o) => `${o.x * TILE_SIZE},${o.y * TILE_SIZE}`));
    const people = here(rt);
    const casters: Caster[] = [
        ...drawables.standing.map((d) => ({
            raster: d.raster,
            x: d.x,
            y: d.y,
            depth: d.raster.width >= 48 ? 24 : 8,
            casts: !burning.has(`${d.x},${d.y}`)
        })),
        ...people.map((m) => {
            const at = placeAvatar(
                lookOf(rt, m) as AvatarConfig,
                m.facing,
                legPoseOf({ x: m.x, y: m.y, facing: m.facing, moving: m.moving }),
                m.def.rest
            );
            return { raster: at.raster, x: Math.floor(m.x) + at.x, y: Math.floor(m.y) + at.y, depth: 8, casts: true };
        }),
        ...(showHero
            ? [
                  (() => {
                      const at = placeAvatar(heroLook as AvatarConfig, heroFacing, legPoseOf(hero));
                      return { raster: at.raster, x: Math.floor(hero.x) + at.x, y: Math.floor(hero.y) + at.y, depth: 8, casts: true };
                  })()
              ]
            : [])
    ];
    const overlays: { raster: Raster; alpha: number }[][] = casters.map(() => []);
    const lamps = inside(place) ? lampsOf(map).map((l) => flickered(l, time)) : [];
    const surfaces: Raster[] = [];
    if (lamps.length > 0) {
        for (const lamp of lamps) {
            const set = buildSceneShadows({ light: lamp, width: ROOM.width, height: ROOM.height, wallY: ROOM.wall, casters });
            if (set.surface) surfaces.push(set.surface);
            set.onCaster.forEach((r, i) => r && overlays[i].push({ raster: r, alpha: SHADOW_ALPHA + 0.1 }));
        }
    } else if (shadowed) {
        sunShadows(casters, drawables.standing.length, sun.light, showHero, overlays);
    }
    const paintOn = (c: Ctx, i: number) => {
        for (const o of overlays[i]) {
            c.globalAlpha = o.alpha;
            drawRaster(c, o.raster, casters[i].x - camera.x, casters[i].y - camera.y);
        }
        c.globalAlpha = 1;
    };
    // Lantern shadows lie on the floor of the tent and stop at its walls; the part on the back wall is drawn once the wall is.
    const clipped = (x: number, y: number, w: number, h: number, draw: () => void) => {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x - camera.x, y - camera.y, w, h);
        ctx.clip();
        ctx.globalAlpha = SHADOW_ALPHA + 0.1;
        draw();
        ctx.restore();
    };
    clipped(ROOM.side, ROOM.wall, ROOM.width - 2 * ROOM.side, ROOM.height - ROOM.wall, () => {
        for (const surface of surfaces) drawRaster(ctx, surface, -camera.x, -camera.y);
    });
    const tarp = !inside(place)
        ? undefined
        : place === "blue"
          ? "blue"
          : place === "school"
            ? "green"
            : place === "medical"
              ? "white"
              : "canvas";
    if (tarp) {
        drawRaster(ctx, buildTentWalls({ ...ROOM, color: tarp }).back, -camera.x, -camera.y);
        clipped(ROOM.side, 0, ROOM.width - 2 * ROOM.side, ROOM.wall, () => {
            for (const surface of surfaces) drawRaster(ctx, surface, -camera.x, -camera.y);
        });
    }
    // Everything that stands is drawn back to front by the line it stands on, so a wall covers a character behind it and a character in
    // front covers the wall. Characters are a tile and a half tall, so they stand 8 px above their tile, and are centred on it.
    const character =
        (look: object, facing: Direction, x: number, y: number, legs: ReturnType<typeof legPoseOf>, rest?: { x: number; y: number }) =>
        (c: Ctx) => {
            const at = placeAvatar(look as AvatarConfig, facing, legs, rest);
            drawRaster(c, at.raster, Math.floor(x) - camera.x + at.x, Math.floor(y) - camera.y + at.y);
        };
    const things: { sortY: number; draw: (c: Ctx) => void }[] = [
        ...drawables.standing.map((d, i) => ({
            sortY: d.sortY,
            draw: (c: Ctx) => {
                drawRaster(c, d.raster, d.x - camera.x, d.y - camera.y);
                paintOn(c, i);
            }
        })),
        // Copying the map: the cardboard lies on Huda's table in front of Nour, and her pencil goes over it with each stroke.
        ...(place === "blue" && story.copying === "work"
            ? [
                  {
                      sortY: 4 * TILE_SIZE,
                      draw: (c: Ctx) => {
                          const x = COPY_SEATS.nour.x * TILE_SIZE + Math.floor((TILE_SIZE - groundCardboard.width) / 2) - camera.x;
                          const y = COPY_SEATS.nour.y * TILE_SIZE + TILE_SIZE + 2 - camera.y;
                          drawRaster(c, groundCardboard, x, y);
                          const stroke = Math.floor(rt.time / STROKE_SECONDS) % 2;
                          drawRaster(c, heldPencil, x + 3 + stroke * 3, y + 1 + stroke);
                          // Huda's own map lies open in front of her, the one being copied.
                          const hers = tableMap;
                          drawRaster(
                              c,
                              hers,
                              COPY_SEATS.huda.x * TILE_SIZE + Math.floor((TILE_SIZE - hers.width) / 2) - camera.x,
                              COPY_SEATS.huda.y * TILE_SIZE + TILE_SIZE + 2 - camera.y
                          );
                      }
                  }
              ]
            : []),
        ...people.map((m, n) => ({
            sortY: lineOf(m),
            draw: (c: Ctx) => {
                // An emote over a head is the haloed mark, drawn the same as Nour's, not the small one built into the avatar.
                const { emote, ...look } = lookOf(rt, m) as { emote?: string };
                const pose = legPoseOf({ x: m.x, y: m.y, facing: m.facing, moving: m.moving });
                const mark = emote ? markOf(emote) : undefined;
                character(mark || !emote ? look : { ...look, emote }, m.facing, m.x, m.y, pose, m.def.rest)(c);
                paintOn(c, drawables.standing.length + n);
                if (mark) {
                    const body = placeAvatar(look as AvatarConfig, m.facing, pose, m.def.rest);
                    const bob = Math.round(Math.sin(rt.time * 6));
                    drawRaster(
                        c,
                        mark,
                        Math.floor(m.x) + TILE_SIZE / 2 - Math.floor(mark.width / 2) - camera.x,
                        Math.floor(m.y) + body.y - mark.height - 1 + bob - camera.y
                    );
                }
            }
        })),
        // A cup of tea in the hand, where the hand is in the pose.
        ...here(rt)
            .filter((m) => m.def.idle?.cup)
            .map((m) => ({
                sortY: lineOf(m) + 1,
                draw: (c: Ctx) => {
                    const hand = avatarHandPoint(lookOf(rt, m) as AvatarConfig, m.facing, m.def.rest);
                    drawRaster(
                        c,
                        teaCup,
                        m.x - camera.x + hand.x - Math.floor(teaCup.width / 2),
                        m.y - camera.y + hand.y - Math.floor(teaCup.height / 2)
                    );
                }
            })),
        // Cardboard lying about Tent City while Nour is looking for it, each piece until she picks it up.
        ...(place === "camp" && story.phase === "errand" && story.errand === "gather"
            ? CARDBOARD.flatMap((c, i) =>
                  story.cardboardTaken.includes(i)
                      ? []
                      : [
                            {
                                sortY: c.y * TILE_SIZE + TILE_SIZE - 2,
                                draw: (g: Ctx) =>
                                    drawRaster(
                                        g,
                                        groundCardboard,
                                        c.x * TILE_SIZE + Math.floor((TILE_SIZE - groundCardboard.width) / 2) - camera.x,
                                        c.y * TILE_SIZE + TILE_SIZE - groundCardboard.height - 1 - camera.y
                                    )
                            }
                        ]
              )
            : []),
        // The newspaper in her mother's hands, until Nour takes it.
        ...(story.newspaperWith === "mother"
            ? here(rt)
                  .filter((m) => m.def.id === "mother")
                  .map((m) => ({
                      sortY: lineOf(m) + 1,
                      draw: (c: Ctx) => {
                          const hand = avatarHandPoint(lookOf(rt, m) as AvatarConfig, m.facing, m.def.rest);
                          drawRaster(c, buildIcon("newspaper"), m.x - camera.x + hand.x - 8, m.y - camera.y + hand.y - 11);
                      }
                  }))
            : []),
        // The fires, flickering: the frame of the cycle they are on drawn over the object, each out of step with its neighbour.
        ...burningObjects(map).map((o) => {
            const flame = flameAt(o, time, THEME)!;
            return { sortY: flame.sortY, draw: (c: Ctx) => drawRaster(c, flame.raster, flame.x - camera.x, flame.y - camera.y) };
        }),
        ...(place === "house" && rt.salma
            ? [
                  {
                      sortY: rt.salma.y + TILE_SIZE,
                      draw: character(SALMA_LOOK, rt.salma.facing, rt.salma.x, rt.salma.y, legPoseOf(rt.salma))
                  }
              ]
            : []),
        ...(!showHero
            ? []
            : [
                  {
                      sortY: hero.y + TILE_SIZE,
                      draw: (c: Ctx) => {
                          const carrying = story.carrying;
                          // What is in her hands: one carried thing, or the things she holds (or has chosen to give) overlapped in a fan.
                          const fan: Raster[] = nourBody?.cloth
                              ? [handkerchief]
                              : story.eating
                                ? [carriedBread]
                                : carrying === "battery"
                                  ? [carriedBattery]
                                  : carrying === "phone"
                                    ? [carriedPhone]
                                    : carrying === "kettle"
                                      ? [carriedKettle]
                                      : (story.offering.length ? story.offering : story.held).map(inHand);
                          const look = heroLook;
                          character(look, heroFacing, hero.x, hero.y, legPoseOf(hero))(c);
                          paintOn(c, casters.length - 1);
                          // Her answer without words: a mark over her head, bobbing a little, with a halo so it reads on any ground.
                          const mark = rt.work ? markOf("sweatdrop") : story.nourEmote ? markOf(story.nourEmote) : undefined;
                          if (mark) {
                              const body = placeAvatar(heroLook as AvatarConfig, heroFacing, legPoseOf(hero));
                              const bob = Math.round(Math.sin(rt.time * 6));
                              drawRaster(
                                  c,
                                  mark,
                                  Math.floor(hero.x) + TILE_SIZE / 2 - Math.floor(mark.width / 2) - camera.x,
                                  Math.floor(hero.y) + body.y - mark.height - 1 + bob - camera.y
                              );
                          }
                          // Something joins her bag: a + and its picture float up over her head, then fade.
                          if (rt.gain) {
                              const body = placeAvatar(heroLook as AvatarConfig, heroFacing, legPoseOf(hero));
                              const age = 1 - rt.gain.left / GAIN_SECONDS;
                              const pics = rt.gain.items.slice(0, 5).map(small);
                              const tall = Math.max(...pics.map((p) => p.height));
                              const wide = 6 + pics.reduce((a, p) => a + p.width + 1, 0);
                              const x = Math.floor(hero.x) + TILE_SIZE / 2 - Math.floor(wide / 2) - camera.x;
                              const y = Math.floor(hero.y) + body.y - tall - 4 - Math.round(age * 8) - camera.y;
                              c.save();
                              c.globalAlpha = age > 0.7 ? Math.max(0, 1 - (age - 0.7) / 0.3) : 1;
                              // A small + with a pale halo, then the small pictures of what she kept.
                              const mid = y + Math.floor(tall / 2);
                              c.fillStyle = theme.paperLight;
                              c.fillRect(x, mid - 2, 5, 3);
                              c.fillRect(x + 1, mid - 3, 3, 5);
                              c.fillStyle = theme.ink;
                              c.fillRect(x + 1, mid - 1, 3, 1);
                              c.fillRect(x + 2, mid - 2, 1, 3);
                              let at = x + 6;
                              for (const pic of pics) {
                                  drawRaster(c, pic, at, y + tall - pic.height);
                                  at += pic.width + 1;
                              }
                              c.restore();
                          }
                          // Huda's kettle in her hand, once it has landed there. From behind (she faces up) the kettle is held in front of her, out
                          // of sight, and so are her hands (the kit draws no hand from behind).
                          // Facing away, the kit draws no hand and a carried kettle is out of sight in front of her; but what she has picked up must show, so it is
                          // drawn at her side, on the arm she carries with.
                          const sideways = hero.facing === "up" && !story.eating && !carrying;
                          if (
                              fan.length &&
                              (!carrying || toss.flight?.item !== carrying) &&
                              toss.flight?.item !== "bundle" &&
                              (hero.facing !== "up" || sideways)
                          ) {
                              const hand = avatarHandPoint(look as AvatarConfig, sideways ? "right" : hero.facing);
                              fan.forEach((held, k) =>
                                  drawRaster(
                                      c,
                                      held,
                                      hero.x - camera.x + hand.x - Math.floor(held.width / 2) + k * 3,
                                      hero.y - camera.y + hand.y - Math.floor(held.height / 2) - k * 2
                                  )
                              );
                          }
                      }
                  }
              ])
    ].sort((a, b) => a.sortY - b.sortY);
    for (const thing of things) thing.draw(ctx);
    if (tarp) drawRaster(ctx, buildTentWalls({ ...ROOM, color: tarp }).front, -camera.x, -camera.y);
    // A thing on its way from one pair of hands to another.
    const flight = toss.flight;
    if (flight?.item === "bundle") {
        story.offering.map(inHand).forEach((r, k) => drawRaster(ctx, r, flight.x - camera.x + k * 3, flight.y - 8 - camera.y - k * 2));
    } else if (
        flight &&
        flight.item !== "kettle" &&
        flight.item !== "bread" &&
        flight.item !== "phone" &&
        flight.item !== "battery" &&
        flight.item !== "map" &&
        flight.item !== "newspaper"
    ) {
        // Passed to her: it comes to rest over her hand at the size it will have there, centred, so it seems to stop in her hands.
        const r = inHand(flight.item);
        drawRaster(ctx, r, Math.round(flight.x - r.width / 2) - camera.x, Math.round(flight.y - r.height / 2) - camera.y);
    } else if (flight && flight.item === "map" && rt.mapFlying) {
        // On its way to the icon: centred on its point, so it comes to rest over the icon's centre.
        const r = buildIcon("willage_map");
        drawRaster(ctx, r, Math.round(flight.x - r.width / 2) - camera.x, Math.round(flight.y - r.height / 2) - camera.y);
    } else if (!flight && rt.mapFlying && rt.mapAt && rt.mapFade !== undefined) {
        // Stopped there, it fades out.
        const r = buildIcon("willage_map");
        ctx.globalAlpha = Math.max(0, rt.mapFade / MAP_FADE);
        drawRaster(ctx, r, Math.round(rt.mapAt.x - r.width / 2) - camera.x, Math.round(rt.mapAt.y - r.height / 2) - camera.y);
        ctx.globalAlpha = 1;
    } else if (flight) {
        drawRaster(
            ctx,
            flight.item === "kettle"
                ? carriedKettle
                : flight.item === "bread"
                  ? carriedBread
                  : flight.item === "phone"
                    ? carriedPhone
                    : flight.item === "battery"
                      ? carriedBattery
                      : flight.item === "map"
                        ? buildIcon("willage_map")
                        : buildIcon("newspaper"),
            flight.x - camera.x,
            flight.y - 8 - camera.y
        );
    }
    // The light going: from late afternoon the street darkens toward a deep blue-brown night. Indoors the lantern's glow warms the room and
    // the rest of it is as dark as the hour, faint by day and strong at night.
    const hour = story.clock.hour;
    if (lamps.length > 0) {
        const ambient = ambientAt(hour);
        for (const lamp of lamps)
            drawRaster(
                ctx,
                buildGlow(lamp, { intensity: (0.4 + ambient * 0.6) * flameLevel(lamp, time) }),
                Math.round(lamp.x - lamp.radius) - camera.x,
                Math.round(lamp.y - lamp.radius) - camera.y
            );
        drawRaster(ctx, buildDarkness(ROOM.width, ROOM.height, lamps, { ambient, color: "#241c3a" }), -camera.x, -camera.y);
    } else {
        // Outdoors the hour is read in the light: one colour over everything, from dawn gold to the blue of night.
        const sky = skyTint(hour);
        if (sky.a > 0) {
            ctx.fillStyle = `rgba(${sky.r}, ${sky.g}, ${sky.b}, ${sky.a})`;
            ctx.fillRect(0, 0, view.width, view.height);
        }
        // The few lights of Tent City (the stove, the lanterns) stay lit as the dark comes on, to guide her back to her tent.
        if (place === "camp" && hour >= DUSK) {
            const glowing = Math.min(1, (hour - DUSK) / 2.5);
            for (const lamp of lampsOf(map).map((l) => flickered(l, time)))
                drawRaster(
                    ctx,
                    buildGlow({ ...lamp, radius: lamp.radius * 0.8 }, { intensity: glowing * 0.9 * flameLevel(lamp, time) }),
                    Math.round(lamp.x - lamp.radius * 0.8) - camera.x,
                    Math.round(lamp.y - lamp.radius * 0.8) - camera.y
                );
        }
    }
    // Going from one place to another: the picture fades to a warm dark and back.
    const dark = Math.max(rt.transition.alpha, rt.passage.alpha, rt.night.alpha);
    if (dark > 0) {
        ctx.fillStyle = `rgba(43, 29, 18, ${Math.min(1, dark)})`;
        ctx.fillRect(0, 0, view.width, view.height);
    }
}
