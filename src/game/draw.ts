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
    castPointShadow,
    flameAt,
    lightReach,
    mapDrawables,
    placeAvatar,
    SHADOW_ALPHA,
    setLight,
    TILE_SIZE,
    type AvatarConfig,
    type Raster
} from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { legPoseOf, type Direction } from "@ragtechdev/pixel-engine";
import { NOUR_LOOK, SALMA_LOOK } from "../characters/index.ts";
import { theme } from "../theme.ts";
import { DOORS, ROOM, SALMA, THEME } from "../places/index.ts";
import { feetOf, PULSE } from "./constants.ts";
import { ambientAt, flickered, lampsOf } from "./lamps.ts";
import { sunAt } from "./sun.ts";
import { openingShot } from "./opening.ts";
import { lookOf } from "./people.ts";
import { hiddenByTent, here, inside } from "./rooms.ts";
import { mapSize, type Runtime } from "./runtime.ts";
import type { Ctx } from "./types.ts";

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
    const { story, toss, hero, camera, view, place, map, pulse, time } = rt;
    ctx.fillStyle = theme.page; // olive green, round the room, the same as the page
    ctx.fillRect(0, 0, view.width, view.height);
    // The sun lights the art (a highlight on the edges that face it) and, outdoors while it is up, throws a shadow from everything that stands.
    const sun = sunAt(story.clock.hour);
    setLight(sun.light);
    const shadowed = sun.up && !inside(place);
    // Tent City has a sea down its east side: the kit draws the shore (wet sand, foam, shallows) where the water meets the land.
    const drawables = mapDrawables(map, THEME, undefined, {
        edges: "soft",
        shore: place === "camp" ? "auto" : "off",
        light: shadowed ? sun.light : undefined
    });
    drawRaster(ctx, drawables.ground, -camera.x, -camera.y);
    // Someone behind a tent is out of sight: they are under its roof, not running on it.
    const hiddenAt = (x: number, y: number) => hiddenByTent(map, feetOf(x, y));
    const people = here(rt).filter((m) => !hiddenAt(m.x, m.y));
    const heroSeen = showHero && !hiddenAt(hero.x, hero.y);
    if (shadowed) {
        // Shadows lie on the ground, under everything that stands and walks.
        ctx.globalAlpha = SHADOW_ALPHA;
        for (const shadow of drawables.shadows) drawRaster(ctx, shadow.raster, shadow.x - camera.x, shadow.y - camera.y);
        const cast = (look: object, facing: Direction, x: number, y: number, rest?: { x: number; y: number }) => {
            const shadow = avatarShadow(look as AvatarConfig, facing, sun.light, "neutral", rest);
            if (shadow) drawRaster(ctx, shadow.raster, x - camera.x + shadow.x, y - camera.y + shadow.y);
        };
        for (const m of people) cast(lookOf(rt, m), m.facing, m.x, m.y, m.def.rest);
        if (heroSeen) cast(NOUR_LOOK, hero.facing, hero.x, hero.y);
        if (place === "house") cast(SALMA_LOOK, "down", SALMA.x * TILE_SIZE, SALMA.y * TILE_SIZE);
        ctx.globalAlpha = 1;
    }
    // Indoors the lantern is the light: everything that stands throws its shadow away from the flame, fainter the further it is from it.
    const lamps = inside(place) ? lampsOf(map).map((l) => flickered(l, time)) : [];
    if (lamps.length > 0) {
        // Shadows lie on the floor of the tent and stop at its walls.
        ctx.save();
        ctx.beginPath();
        ctx.rect(ROOM.side - camera.x, ROOM.wall - camera.y, ROOM.width - 2 * ROOM.side, ROOM.height - ROOM.wall);
        ctx.clip();
        const cast = (raster: Raster, x: number, y: number, skip?: boolean) => {
            if (skip) return;
            for (const lamp of lamps) {
                const shadow = castPointShadow(raster, { light: lamp, x, y });
                if (!shadow) continue;
                ctx.globalAlpha = (SHADOW_ALPHA + 0.1) * Math.max(0.25, lightReach(lamp, x + raster.width / 2, y + raster.height));
                drawRaster(ctx, shadow.raster, x + shadow.x - camera.x, y + shadow.y - camera.y);
            }
        };
        const burning = new Set(burningObjects(map).map((o) => `${o.x * TILE_SIZE},${o.y * TILE_SIZE}`));
        for (const d of drawables.standing) cast(d.raster, d.x, d.y, burning.has(`${d.x},${d.y}`));
        for (const m of people) {
            const at = placeAvatar(
                lookOf(rt, m) as AvatarConfig,
                m.facing,
                legPoseOf({ x: m.x, y: m.y, facing: m.facing, moving: m.moving }),
                m.def.rest
            );
            cast(at.raster, m.x + at.x, m.y + at.y);
        }
        if (heroSeen) {
            const at = placeAvatar(NOUR_LOOK as AvatarConfig, hero.facing, legPoseOf(hero));
            cast(at.raster, hero.x + at.x, hero.y + at.y);
        }
        ctx.globalAlpha = 1;
        ctx.restore();
    }
    if (pulse) {
        ctx.fillStyle = `rgba(255, 244, 200, ${(pulse.left / PULSE) * 0.7})`;
        ctx.fillRect(pulse.x * TILE_SIZE - camera.x, pulse.y * TILE_SIZE - camera.y, 2 * TILE_SIZE, 2 * TILE_SIZE);
    }
    const tarp = !inside(place) ? undefined : place === "blue" ? "blue" : "canvas";
    if (tarp) drawRaster(ctx, buildTentWalls({ ...ROOM, color: tarp }).back, -camera.x, -camera.y);
    // Everything that stands is drawn back to front by the line it stands on, so a wall covers a character behind it and a character in
    // front covers the wall. Characters are a tile and a half tall, so they stand 8 px above their tile, and are centred on it.
    const character =
        (look: object, facing: Direction, x: number, y: number, legs: ReturnType<typeof legPoseOf>, rest?: { x: number; y: number }) =>
        (c: Ctx) => {
            const at = placeAvatar(look as AvatarConfig, facing, legs, rest);
            drawRaster(c, at.raster, x - camera.x + at.x, y - camera.y + at.y);
        };
    const things: { sortY: number; draw: (c: Ctx) => void }[] = [
        ...drawables.standing.map((d) => ({ sortY: d.sortY, draw: (c: Ctx) => drawRaster(c, d.raster, d.x - camera.x, d.y - camera.y) })),
        ...people.map((m) => ({
            sortY: m.y + TILE_SIZE,
            draw: character(
                lookOf(rt, m),
                m.facing,
                m.x,
                m.y,
                legPoseOf({ x: m.x, y: m.y, facing: m.facing, moving: m.moving }),
                m.def.rest
            )
        })),
        // A cup of tea in the hand, where the hand is in the pose.
        ...people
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
            ? people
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
        ...(!heroSeen
            ? []
            : [
                  {
                      sortY: hero.y + TILE_SIZE,
                      draw: (c: Ctx) => {
                          const carrying = story.carryingKettle;
                          const look =
                              toss.flight?.item === "map"
                                  ? { ...NOUR_LOOK, emote: "idea" }
                                  : carrying
                                    ? { ...NOUR_LOOK, armPose: "carry", armSide: "right" }
                                    : NOUR_LOOK;
                          character(look, hero.facing, hero.x, hero.y, legPoseOf(hero))(c);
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
                buildGlow(lamp, { intensity: 0.4 + ambient * 0.6 }),
                lamp.x - lamp.radius - camera.x,
                lamp.y - lamp.radius - camera.y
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
