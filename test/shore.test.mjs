// The sea is not a wall of tiles: its edge comes in and goes out, and Nour can walk right up to it wherever it is.
import assert from "node:assert/strict";
import test from "node:test";
import { waterEdge } from "../src/render/camp-ground.ts";
import { createWorld } from "../src/world/index.ts";
import { goTo, outside, walk } from "./helpers.mjs";

/** The water's edge at a row of pixels, nearest and furthest from the land over the tide's loop (a quarter second a picture). */
const edgeRange = (y) => {
    const xs = Array.from({ length: 16 }, (_, f) => waterEdge(f / 4)(y));
    return { near: Math.min(...xs), far: Math.max(...xs) };
};

test("Nour walks east along the beach up to the water's edge, not stopped short by something unseen and never in the sea", () => {
    let reached = 0;
    for (const ty of [8, 9, 10, 13, 15, 17]) {
        const w = createWorld();
        outside(w);
        try {
            goTo(w, 30, ty);
        } catch {
            continue; // a tent, a ruin or a stone is there
        }
        walk(w, "right", 200);
        const y = w.hero.y + 14;
        const { near, far } = edgeRange(y);
        const feet = w.hero.x + 13;
        assert.ok(feet <= far, `row ${ty}: not in the sea (feet at ${feet}, the water reaches ${far})`);
        // Either she is at the water, or something that can be seen (a rock, a tent, a crate) is in the way.
        if (feet >= near - 6) reached += 1;
    }
    assert.ok(reached >= 3, `she reaches the water's edge on several rows (${reached})`);
});
