import { buildIcon } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";

/**
 * Paints the heart on a neighbour's portrait: faded out at first, then filled from the bottom up as far as `fill` (0 to 1), so trust
 * shows as the heart slowly filling, with no number and no panel.
 */
export function paintHeart(canvas: HTMLCanvasElement, fill: number): void {
    const empty = buildIcon("heart_empty");
    const full = buildIcon("heart");
    canvas.width = empty.width;
    canvas.height = empty.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 0.4;
    drawRaster(ctx, empty, 0, 0);
    if (fill > 0) {
        // The filled heart shows from the bottom up, in whole pixels.
        // The picture has empty rows round the heart, so the fill is counted over the heart's own rows: a third full is a third of its height.
        const inRow = (y: number) => full.px.slice(y * full.width, (y + 1) * full.width).some((v) => v !== 0);
        let top = 0;
        while (top < full.height && !inRow(top)) top += 1;
        let bottom = full.height - 1;
        while (bottom > top && !inRow(bottom)) bottom -= 1;
        const rows = Math.max(1, Math.round((bottom - top + 1) * Math.min(1, fill)));
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, bottom + 1 - rows, full.width, rows);
        ctx.clip();
        ctx.globalAlpha = 1;
        drawRaster(ctx, full, 0, 0);
        ctx.restore();
    }
    ctx.globalAlpha = 1;
}
