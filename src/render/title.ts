// The title scene's picture (docs/systems/title-scene.md): the backdrop of Tent City at sunrise and the gathering standing on it, back to front,
// with their shadows and the morning's light. Everything here is the kit's art (the ground, the tents, the trees, the avatars); this only places
// it. No rules and no words: who stands where is `src/systems/title/rules.ts`.
import {
    avatarShadow,
    mapDrawables,
    placeAvatar,
    setLight,
    SHADOW_ALPHA,
    TILE_SIZE,
    type AvatarConfig,
    type Raster
} from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { LOOK_OF } from "../npcs/index.ts";
import { THEME, titleBackdrop } from "../places/index.ts";
import { GATHERING, SPOT, idleAt, titleCamera } from "../systems/title/rules.ts";
import { TITLE_HOUR } from "../systems/title/tuning.ts";
import { theme } from "../theme.ts";
import type { Ctx } from "../world/types.ts";
import { groundBeyond } from "./draw.ts";
import { skyTint, sunAt } from "./sun.ts";

let backdrop: ReturnType<typeof titleBackdrop> | undefined;

/** Paints one frame of the title scene, `seconds` after it opened, on a canvas `view` pixels across. */
export function paintTitle(ctx: Ctx, view: { readonly width: number; readonly height: number }, seconds: number): void {
    backdrop ??= titleBackdrop();
    ctx.fillStyle = theme.page;
    ctx.fillRect(0, 0, view.width, view.height);
    const sun = sunAt(TITLE_HOUR);
    setLight(sun.light);
    const drawables = mapDrawables(backdrop, THEME, undefined, { edges: "soft", light: sun.light });
    const camera = titleCamera(view);
    drawRaster(ctx, drawables.ground, -camera.x, -camera.y);
    // A window wider than the backdrop holds (wider than 32:9) gets more of the same bare ground past its edge, mirrored, as the game's rooms do.
    groundBeyond(ctx, drawables.ground, camera, view);

    const people = GATHERING.flatMap((p, i) => {
        const look = LOOK_OF[p.id];
        if (!look) return [];
        // The tile's corner: the feet are at its foot, in the middle.
        return [
            {
                look: { ...look, ...idleAt(i, p.id, seconds) } as AvatarConfig,
                x: SPOT.x + p.dx - TILE_SIZE / 2,
                y: SPOT.y + p.dy - TILE_SIZE
            }
        ];
    });
    ctx.globalAlpha = SHADOW_ALPHA;
    for (const s of drawables.shadows) drawRaster(ctx, s.raster, s.x - camera.x, s.y - camera.y);
    for (const p of people) {
        const shadow = avatarShadow(p.look, "down", sun.light, "neutral");
        if (shadow) drawRaster(ctx, shadow.raster, p.x + shadow.x - camera.x, p.y + shadow.y - camera.y);
    }
    ctx.globalAlpha = 1;

    // Everything that stands, back to front by the row its feet are on.
    const things: { sortY: number; raster: Raster; x: number; y: number }[] = [
        ...drawables.standing,
        ...people.map((p) => {
            const placed = placeAvatar(p.look, "down", "neutral");
            return { sortY: p.y + TILE_SIZE, raster: placed.raster, x: p.x + placed.x, y: p.y + placed.y };
        })
    ];
    things.sort((a, b) => a.sortY - b.sortY);
    for (const t of things) drawRaster(ctx, t.raster, t.x - camera.x, t.y - camera.y);

    // The hour in the light: the gold of the early morning over everything.
    const sky = skyTint(TITLE_HOUR);
    if (sky.a > 0) {
        ctx.fillStyle = `rgba(${sky.r}, ${sky.g}, ${sky.b}, ${sky.a})`;
        ctx.fillRect(0, 0, view.width, view.height);
    }
}
