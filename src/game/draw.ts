// What is drawn each frame, back to front: the ground, the tent walls, everything that stands (sorted by the line it stands on), the
// hand-overs and the fade.
import {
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
    type AvatarConfig,
    type Light,
    type Raster
} from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { legPoseOf, type Direction } from "@ragtechdev/pixel-engine";
import { NOUR_LOOK, SALMA_LOOK } from "../characters/index.ts";
import { theme } from "../theme.ts";
import { campGround } from "./camp-ground.ts";
import { DOORS, ROOM, SALMA, THEME } from "../places/index.ts";
import { PULSE } from "./constants.ts";
import { ambientAt, flameLevel, flickered, lampsOf } from "./lamps.ts";
import { sunAt } from "./sun.ts";
import { openingShot } from "./opening.ts";
import { lookOf } from "./people.ts";
import { here, inside } from "./rooms.ts";
import { mapSize, type Runtime } from "./runtime.ts";
import type { Ctx } from "./types.ts";

/** A thing that stands, as the scene shadows see it. */
type Caster = { raster: Raster; x: number; y: number; depth: number; casts: boolean };

/** The sun's shadows on the things that stand, kept from one frame to the next while nothing that stands has moved and the sun is where it was. */
let still: { key: string; onCaster: readonly (Raster | undefined)[] } | undefined;

/** The shadows the people throw: which people they were for, and the two passes, each made on its own turn. */
const walked: { size: number; parts: Map<number, Raster>[] } = { size: -1, parts: [new Map(), new Map(), new Map(), new Map()] };
let walkedTurn = 0;

/**
 * The shadows the sun throws on things (a person on a tent, a tent on a box), added to `overlays`, one list for each caster. The things that
 * never move are worked out once for each place of the sun; each frame adds only what the people do, and only near them, because the work
 * grows with the pixels to be lit and the things in the way.
 */
function sunShadows(
    casters: Caster[],
    statics: number,
    light: Light,
    camera: { x: number; y: number },
    view: { width: number; height: number },
    overlays: { raster: Raster; alpha: number }[][]
) {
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
    // The people in view, and the standing things a shadow of theirs can reach (a person's is at most about 80 px long).
    const REACH = 80;
    const walkers = casters
        .map((c, i) => i)
        .filter(
            (i) =>
                i >= statics &&
                casters[i].x + casters[i].raster.width > camera.x - REACH &&
                casters[i].x < camera.x + view.width + REACH &&
                casters[i].y + casters[i].raster.height > camera.y - REACH &&
                casters[i].y < camera.y + view.height + REACH
        );
    if (walkers.length === 0) return;
    const near = casters
        .map((c, i) => i)
        .filter(
            (i) =>
                i < statics &&
                walkers.some(
                    (w) =>
                        Math.abs(casters[w].x - casters[i].x - casters[i].raster.width / 2) < REACH + casters[i].raster.width / 2 &&
                        Math.abs(casters[w].y - casters[i].y) < REACH + casters[i].raster.height
                )
        );
    const order = [...near, ...walkers];
    // The people shade the things and each other; then the things shade the people.
    // With a crowd about, working these out takes longer than a frame, so they are made again every few frames, and until then the last ones are
    // kept while the same people are in view.
    // With a crowd about, working the shadows out takes longer than a frame, so it is done in four parts, one part a frame, each kept until its next
    // turn: the people's shadows on the things and on each other (half of the people casting, then the other half), and the things' shadows on the
    // people (half of the people receiving, then the other half). The cost is the same every frame, with no frame that waits. The parts are kept
    // by thing, not by who is in view, so a person walking into view or out of it never makes a shadow blink off while the parts catch up.
    // A different place has different things: start again.
    if (walked.size !== casters.length) walked.parts = [new Map(), new Map(), new Map(), new Map()];
    walked.size = casters.length;
    const part = walkedTurn;
    const half = part % 2;
    const made = buildSceneShadows({
        width,
        height,
        sun: light,
        ground: false,
        // Which half a person is in is fixed by who they are (their place in the list of everything), not by who else is in view: if it moved
        // as people came and went, a shadow of theirs kept from the other half would be drawn on top of the new one.
        casters: order.map((i) =>
            part < 2
                ? { ...casters[i], casts: i >= statics && i % 2 === half }
                : { ...casters[i], casts: i < statics && casters[i].casts, receives: i >= statics && i % 2 === half }
        )
    }).onCaster;
    const kept = (walked.parts[part] = new Map<number, Raster>());
    order.forEach((i, n) => made[n] && kept.set(i, made[n]!));
    walkedTurn = (walkedTurn + 1) % 4;
    for (const i of order) {
        for (const stored of walked.parts) {
            const r = stored.get(i);
            if (r) overlays[i].push({ raster: r, alpha });
        }
    }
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
    if (shot.place === "camp") {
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

function renderRoom(rt: Runtime, ctx: Ctx, showHero: boolean) {
    // The camera sits on whole pixels, so the people are drawn on them too: a person at a fraction of a pixel would wobble against the ground.
    const { story, toss, hero, camera, view, place, map, pulse, time } = rt;
    ctx.fillStyle = theme.page; // olive green, round the room, the same as the page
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
    drawRaster(ctx, place === "camp" ? campGround(map, time) : drawables.ground, -camera.x, -camera.y);
    if (shadowed) {
        // Shadows lie on the ground, under everything that stands and walks.
        ctx.globalAlpha = SHADOW_ALPHA;
        for (const shadow of drawables.shadows) drawRaster(ctx, shadow.raster, shadow.x - camera.x, shadow.y - camera.y);
        const cast = (look: object, facing: Direction, x: number, y: number, rest?: { x: number; y: number }) => {
            const shadow = avatarShadow(look as AvatarConfig, facing, sun.light, "neutral", rest);
            if (shadow) drawRaster(ctx, shadow.raster, Math.floor(x) - camera.x + shadow.x, Math.floor(y) - camera.y + shadow.y);
        };
        for (const m of here(rt)) cast(lookOf(rt, m), m.facing, m.x, m.y, m.def.rest);
        if (showHero) cast(NOUR_LOOK, hero.facing, hero.x, hero.y);
        if (place === "house") cast(SALMA_LOOK, "down", SALMA.x * TILE_SIZE, SALMA.y * TILE_SIZE);
        ctx.globalAlpha = 1;
    }
    // Everything that stands, and walks, as a cut-out with a place on the floor: it throws its shadow on the ground, on the wall behind it and
    // on whatever stands near it. Outdoors the sun throws it (the ground already has its own); indoors each lantern does.
    const heroLook = !showHero
        ? NOUR_LOOK
        : toss.flight?.item === "map"
          ? { ...NOUR_LOOK, emote: "idea" }
          : story.carryingKettle
            ? { ...NOUR_LOOK, armPose: "carry", armSide: "right" }
            : NOUR_LOOK;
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
                      const at = placeAvatar(heroLook as AvatarConfig, hero.facing, legPoseOf(hero));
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
        sunShadows(casters, drawables.standing.length, sun.light, camera, view, overlays);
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
    if (pulse) {
        ctx.fillStyle = `rgba(255, 244, 200, ${(pulse.left / PULSE) * 0.7})`;
        ctx.fillRect(pulse.x * TILE_SIZE - camera.x, pulse.y * TILE_SIZE - camera.y, 2 * TILE_SIZE, 2 * TILE_SIZE);
    }
    const tarp = !inside(place) ? undefined : place === "blue" ? "blue" : "canvas";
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
        ...people.map((m, n) => ({
            sortY: m.y + TILE_SIZE,
            draw: (c: Ctx) => {
                character(
                    lookOf(rt, m),
                    m.facing,
                    m.x,
                    m.y,
                    legPoseOf({ x: m.x, y: m.y, facing: m.facing, moving: m.moving }),
                    m.def.rest
                )(c);
                paintOn(c, drawables.standing.length + n);
            }
        })),
        // A cup of tea in the hand, where the hand is in the pose.
        ...here(rt)
            .filter((m) => m.def.idle?.cup)
            .map((m) => ({
                sortY: m.y + TILE_SIZE + 1,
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
        // The newspaper in her mother's hands, until Nour takes it.
        ...(story.newspaperWith === "mother"
            ? here(rt)
                  .filter((m) => m.def.id === "mother")
                  .map((m) => ({
                      sortY: m.y + TILE_SIZE + 1,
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
        ...(place === "house"
            ? [
                  {
                      sortY: (SALMA.y + 1) * TILE_SIZE,
                      draw: character(SALMA_LOOK, "down", SALMA.x * TILE_SIZE, SALMA.y * TILE_SIZE, "neutral")
                  }
              ]
            : []),
        ...(!showHero
            ? []
            : [
                  {
                      sortY: hero.y + TILE_SIZE,
                      draw: (c: Ctx) => {
                          const carrying = story.carryingKettle;
                          const look = heroLook;
                          character(look, hero.facing, hero.x, hero.y, legPoseOf(hero))(c);
                          paintOn(c, casters.length - 1);
                          // Huda's kettle in her hand, once it has landed there. From behind (she faces up) the kettle is held in front of her, out
                          // of sight, and so are her hands (the kit draws no hand from behind).
                          if (carrying && toss.flight?.item !== "kettle" && hero.facing !== "up") {
                              const hand = avatarHandPoint(look as AvatarConfig, hero.facing);
                              drawRaster(
                                  c,
                                  carriedKettle,
                                  hero.x - camera.x + hand.x - Math.floor(carriedKettle.width / 2),
                                  hero.y - camera.y + hand.y - Math.floor(carriedKettle.height / 2)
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
    if (flight) {
        drawRaster(
            ctx,
            flight.item === "kettle" ? carriedKettle : flight.item === "map" ? buildIcon("willage_map") : buildIcon("newspaper"),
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
        const dusk = Math.max(0, Math.min(1, (hour - 16) / 3));
        if (dusk > 0) {
            ctx.fillStyle = `rgba(36, 28, 58, ${0.5 * dusk})`;
            ctx.fillRect(0, 0, view.width, view.height);
        }
    }
    // Going from one place to another: the picture fades to a warm dark and back.
    const dark = rt.transition.alpha;
    if (dark > 0) {
        ctx.fillStyle = `rgba(43, 29, 18, ${Math.min(1, dark)})`;
        ctx.fillRect(0, 0, view.width, view.height);
    }
}
