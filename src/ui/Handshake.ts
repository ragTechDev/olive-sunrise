import { avatarHands, buildAvatar, type AvatarConfig } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { STATESMEN } from "../looks.ts";

/**
 * The picture in the committee's newspaper: a statesman of each land shaking hands. The left one faces right and the right one faces left, each with an arm
 * reached out, and the two are set so their hands are in the same place. It is drawn at avatar scale on a small canvas, and the page shows it in sepia (a
 * CSS filter, so it keeps no colour of its own) at a whole-number zoom.
 */
export function handshakePicture(): HTMLCanvasElement {
    const reach = { armPose: "reach", armSide: "right" } as const;
    const left: AvatarConfig = { ...STATESMEN[0], ...reach, headOrientation: "right" };
    const right: AvatarConfig = { ...STATESMEN[1], ...reach, headOrientation: "left" };
    const a = buildAvatar(left);
    const b = buildAvatar(right);
    const handA = avatarHands(left).right!;
    const handB = avatarHands(right).right!;
    // The right-hand man is shifted so his hand lands on the other's, and the two are the same height at the feet.
    const dx = handA.x - handB.x;
    const width = Math.max(a.width, dx + b.width);
    const height = Math.max(a.height, b.height);
    const canvas = document.createElement("canvas");
    canvas.width = width + 2;
    canvas.height = height + 1;
    const ctx = canvas.getContext("2d");
    if (ctx) {
        drawRaster(ctx, a, 1, height - a.height);
        drawRaster(ctx, b, 1 + dx, height - b.height);
    }
    canvas.className = "pamphlet-sheet__picture";
    return canvas;
}
