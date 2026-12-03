import { buildAvatar, type Raster } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { LOOK_OF } from "../looks.ts";

/** How many rows of the avatar show: the head and the top of the body, like the speaker's portrait in a game's dialogue box. */
export const PORTRAIT_ROWS = 18;

const cache = new Map<string, Raster | undefined>();

/** How many rows of a speaker show: a child, who is small, shows her head and the top of her body, the first 80% of the picture, down to the waist. */
export const portraitRows = (speaker: string, raster: Raster): number => (LOOK_OF[speaker]?.growthStage === "child" ? Math.round(raster.height * 0.8) : PORTRAIT_ROWS);

/** The speaker, facing us, or undefined for a voice with no look (nothing is shown). */
export const portraitOf = (speaker: string): Raster | undefined => {
    if (!cache.has(speaker)) {
        const look = LOOK_OF[speaker];
        cache.set(speaker, look ? buildAvatar({ ...look, headOrientation: "front", legPose: "neutral" }) : undefined);
    }
    return cache.get(speaker);
};

/** Paints a speaker's portrait on a canvas, or reports that there is none. */
export const paintPortrait = (canvas: HTMLCanvasElement, speaker: string): boolean => {
    const raster = portraitOf(speaker);
    if (!raster) return false;
    const rows = portraitRows(speaker, raster);
    canvas.width = raster.width;
    canvas.height = rows;
    // Two screen pixels to every pixel of the picture, whatever the width of this avatar: a fixed width would stretch the wider or narrower ones.
    canvas.style.width = `calc(var(--scale, 4) * ${raster.width * 2}px)`;
    canvas.style.height = `calc(var(--scale, 4) * ${rows * 2}px)`;
    const ctx = canvas.getContext("2d");
    if (!ctx) return false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawRaster(ctx, raster, 0, 0);
    return true;
};
