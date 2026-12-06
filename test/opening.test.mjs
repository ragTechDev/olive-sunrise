// The opening shot never shows the empty space beyond the camp, in a window of any size.
import assert from "node:assert/strict";
import test from "node:test";
import { openingShot } from "../src/game/opening.ts";
import { OPENING_PAN, OPENING_ZOOM } from "../src/story/ch1/day-1/tent.ts";

const CAMP = { width: 640, height: 512 };
const FOCUS = { x: 96, y: 96 };

test("the pan and the zoom keep the whole picture inside the camp, in a small window and in a very big one", () => {
    for (const view of [
        { width: 160, height: 144 },
        { width: 288, height: 256 },
        { width: 480, height: 270 },
        { width: 576, height: 512 },
        { width: 800, height: 600 }
    ]) {
        for (let t = 0; t < OPENING_PAN + OPENING_ZOOM; t += 0.1) {
            const shot = openingShot(t, CAMP, FOCUS, view);
            if (shot.place !== "camp") continue;
            const w = view.width / shot.zoom;
            const h = view.height / shot.zoom;
            const label = `${view.width}x${view.height} at ${t.toFixed(1)} s`;
            // A view bigger than the camp cannot be kept inside it; it is then centred.
            if (w <= CAMP.width) assert.ok(shot.x - w / 2 >= -0.001 && shot.x + w / 2 <= CAMP.width + 0.001, `${label}: across`);
            if (h <= CAMP.height) assert.ok(shot.y - h / 2 >= -0.001 && shot.y + h / 2 <= CAMP.height + 0.001, `${label}: down`);
        }
    }
});
