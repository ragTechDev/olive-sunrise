import { avatarPortrait, type Raster } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { LOOK_OF } from "../npcs/index.ts";

const cache = new Map<string, Raster | undefined>();

/**
 * The speaker's head and the top of the body, facing us (the kit's `avatarPortrait`), or undefined for a voice with no look (nothing is
 * shown). Whatever they are doing in the world (sitting on the floor, lying down), the portrait stands neutral.
 */
export const portraitOf = (speaker: string): Raster | undefined => {
    const look = LOOK_OF[speaker];
    // Kept by the look as well as the speaker: Nour's is the one the player chose, and may differ from the one drawn before.
    const key = `${speaker}:${JSON.stringify(look)}`;
    if (!cache.has(key))
        cache.set(key, look ? avatarPortrait({ ...look, bodyPose: "stand", legs: undefined, lieSide: undefined }) : undefined);
    return cache.get(key);
};

/** Paints a speaker's portrait on a canvas, or reports that there is none. */
export const paintPortrait = (canvas: HTMLCanvasElement, speaker: string): boolean => {
    const raster = portraitOf(speaker);
    if (!raster) return false;
    canvas.width = raster.width;
    canvas.height = raster.height;
    // Two screen pixels to every pixel of the picture, whatever the width of this avatar: a fixed width would stretch the wider or
    // narrower ones.
    canvas.style.width = `calc(var(--scale, 4) * ${raster.width * 2}px)`;
    canvas.style.height = `calc(var(--scale, 4) * ${raster.height * 2}px)`;
    const ctx = canvas.getContext("2d");
    if (!ctx) return false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawRaster(ctx, raster, 0, 0);
    return true;
};
