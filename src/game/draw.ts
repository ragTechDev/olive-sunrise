// What is drawn each frame, back to front: the ground, the tent walls, everything that stands (sorted by the line it stands on), the
// hand-overs and the fade.
import {
    avatarHandPoint,
    buildHeldObject,
    buildIcon,
    buildTentWalls,
    burningObjects,
    flameAt,
    mapDrawables,
    placeAvatar,
    TILE_SIZE,
    type AvatarConfig
} from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { legPoseOf, type Direction } from "@ragtechdev/pixel-engine";
import { NOUR_LOOK, SALMA_LOOK } from "../characters/index.ts";
import { ROOM, SALMA, THEME } from "../places/index.ts";
import { PULSE } from "./constants.ts";
import { lookOf } from "./people.ts";
import { here, inside } from "./rooms.ts";
import type { Runtime } from "./runtime.ts";
import type { Ctx } from "./types.ts";

/** A cup of tea at avatar scale, cut to its own size (the kit's cup at 8 pixels a tile, its empty edge trimmed). */
const teaCup = buildHeldObject("cup", THEME);
/** Huda's kettle at avatar scale, for Nour to carry to Yousef. */
const carriedKettle = buildHeldObject("kettle", THEME);

export function render(rt: Runtime, ctx: Ctx) {
    const { story, toss, hero, camera, view, place, map, pulse, time } = rt;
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
    const character =
        (look: object, facing: Direction, x: number, y: number, legs: ReturnType<typeof legPoseOf>, rest?: { x: number; y: number }) =>
        (c: Ctx) => {
            const at = placeAvatar(look as AvatarConfig, facing, legs, rest);
            drawRaster(c, at.raster, x - camera.x + at.x, y - camera.y + at.y);
        };
    const things: { sortY: number; draw: (c: Ctx) => void }[] = [
        ...drawables.standing.map((d) => ({ sortY: d.sortY, draw: (c: Ctx) => drawRaster(c, d.raster, d.x - camera.x, d.y - camera.y) })),
        ...here(rt).map((m) => ({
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
    // Going from one place to another: the picture fades to a warm dark and back.
    const dark = rt.transition.alpha;
    if (dark > 0) {
        ctx.fillStyle = `rgba(43, 29, 18, ${Math.min(1, dark)})`;
        ctx.fillRect(0, 0, view.width, view.height);
    }
}
