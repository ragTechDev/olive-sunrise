import { buildHandshake } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { STATESMEN } from "../characters/index.ts";

/**
 * The picture in the committee's newspaper: a statesman of each land shaking hands (the kit's `buildHandshake`), drawn at avatar scale on
 * a small canvas. The page shows it in sepia (a CSS filter, so it keeps no colour of its own) at a whole-number zoom.
 */
export function handshakePicture(): HTMLCanvasElement {
    const picture = buildHandshake(STATESMEN[0], STATESMEN[1]);
    const canvas = document.createElement("canvas");
    canvas.width = picture.width;
    canvas.height = picture.height;
    const ctx = canvas.getContext("2d");
    if (ctx) drawRaster(ctx, picture, 0, 0);
    canvas.className = "pamphlet-sheet__picture";
    return canvas;
}
