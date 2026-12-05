// Day 1, the world itself: walls, walking, collisions and drawing. Plays the real world headlessly (`pnpm test`).
import assert from "node:assert/strict";
import test from "node:test";
import { queryCell } from "@ragtechdev/pixel-sprites";
import { createWorld } from "../src/game/index.ts";
import { tentBodies } from "../src/game/rooms.ts";
import { BOOK_AT, RUBBLE_GOAL } from "../src/story/index.ts";
import { advance, tap, rubbleBlocks, open, walk, goTo, faceTile, outside, reachYard, clearOne } from "./helpers.mjs";

test("walls of the world hold: the fence stops the hero and Salma is out of reach", () => {
    const w = createWorld();
    reachYard(w);
    goTo(w, 12, 4);
    for (let i = 0; i < 8; i += 1) {
        w.game.input.press("up");
        advance(w, 12);
    }
    w.game.input.release("up");
    advance(w, 4);
    assert.equal(w.hero.ty, 4, "the fence is in the way");
    assert.equal(queryCell(w.map(), 12, 3)?.solid, true);
});

test("walking is smooth: the hero moves a pixel at a time and stops the moment the key is let go", () => {
    const w = createWorld();
    outside(w);
    const x0 = w.hero.x;
    w.game.input.press("right");
    advance(w, 20);
    w.game.input.release("right");
    advance(w, 1);
    const [x, y] = [w.hero.x, w.hero.y];
    assert.ok(x > x0 && x < x0 + 40, "it moved, by pixels and not by whole tiles");
    assert.notEqual(x % 16, 0, "it did not snap to a tile");
    advance(w, 60);
    assert.deepEqual([w.hero.x, w.hero.y], [x, y], "no overshoot after letting go");
});

test("nothing that is there can be walked through: the front of the tent, the panel, the box, the kettle, the laptop and the rubble", () => {
    const w = createWorld();
    for (const [x, y, what] of [
        [5, 7, "tent"],
        [8, 6, "panel"],
        [9, 6, "box"],
        [9, 9, "kettle"],
        [2, 7, "laptop"],
        [10, 11, "rubble"],
        [16, 7, "rubble"]
    ]) {
        assert.equal(w.canEnter(x, y), false, what);
    }
    // And for real: walking right into the kettle stops against it.
    reachYard(w);
    goTo(w, 8, 9);
    walk(w, "right", 60);
    // The kettle blocks the 10 pixels it is drawn across (x = 147 to 157), so the feet stop at 147.
    assert.ok(w.hero.x + 13 <= 147 && w.hero.x + 13 >= 143, `stopped flush against the kettle, not on it (x = ${w.hero.x})`);
});

test("nobody can walk on a tent: its roof and body are solid, and only its doorway is open", () => {
    const w = createWorld();
    outside(w);
    // Neighbours stroll about, so wait until nobody is standing in the doorway to look at the tent itself.
    for (let i = 0; i < 1800 && !(w.canEnter(5, 7) && w.canEnter(6, 7)); i += 1) advance(w);
    assert.equal(w.canEnter(5, 5), false, "the peak is solid");
    assert.equal(w.canEnter(5, 6), false, "so is the body: nobody stands on a tent");
    assert.equal(w.canEnter(4, 7), false, "and the front");
    assert.equal(w.canEnter(5, 7), true, "the doorway is open on the left of the middle");
    assert.equal(w.canEnter(6, 7), true, "and on the right: the drawn door is centred between them");
    assert.equal(w.canEnter(5, 4), true, "behind the tent is open ground");
});

test("the hero walks right up to the front of the tent, and up to the back of the kettle", () => {
    const w = createWorld();
    outside(w);
    goTo(w, 4, 8); // below the tent, left of the doorway, which is in the middle of it
    walk(w, "up", 40);
    // The tent's front starts 8 pixels above its bottom edge (y = 128), and the feet are the lowest 4 of the 16.
    assert.equal(w.hero.y + 16, 132, "stopped with the feet against the front of the tent");
    const k = createWorld();
    reachYard(k);
    goTo(k, 9, 8);
    walk(k, "down", 40);
    // The kettle blocks its lowest 4 pixels only.
    assert.ok(k.hero.y + 16 > 9 * 16 + 8 && k.hero.y + 16 <= 9 * 16 + 12, `stopped just behind the kettle, feet at ${k.hero.y + 16}`);
    assert.ok(k.hero.y < 9 * 16, "and stands over the kettle's tile, not above it");
});

test("nobody can get onto a tent from any side, behind it, beside it or through its front", () => {
    const w = createWorld();
    outside(w);
    goTo(w, 3, 6); // beside the tent
    walk(w, "right", 80);
    assert.ok(w.hero.tx <= 3, `stopped at the side of the tent (tile ${w.hero.tx})`);
    const v = createWorld();
    outside(v);
    goTo(v, 5, 4); // behind it
    walk(v, "down", 80);
    assert.ok(v.hero.y + 16 <= 5 * 16 + 10, `stopped at the back of the tent (feet at ${v.hero.y + 16})`);
    // Not even the children, who run about everywhere: nobody ever stands on a tent.
    const bodies = tentBodies(v.map());
    const kids = ["omar", "tala", "yara", "karim", "hana"];
    for (let i = 0; i < 3600; i += 1) {
        advance(v);
        for (const id of kids) {
            const p = v.people().find((q) => q.id === id);
            const feet = { x: p.x + 3, y: p.y + 12, width: 10, height: 4 };
            assert.ok(
                !bodies.some(
                    (b) => feet.x < b.x + b.width && b.x < feet.x + feet.width && feet.y < b.y + b.height && b.y < feet.y + feet.height
                ),
                `${id} ran onto a tent`
            );
        }
    }
});

test("the hero cannot walk while talking", () => {
    const w = createWorld();
    reachYard(w);
    faceTile(w, 9, 9);
    tap(w, "a");
    assert.equal(w.story.busy, true);
    const at = [w.hero.tx, w.hero.ty];
    w.game.input.press("left");
    advance(w, 60);
    w.game.input.release("left");
    assert.deepEqual([w.hero.tx, w.hero.ty], at);
});

test("the hero can walk behind a pile of rubble and is stopped by its front", () => {
    const w = createWorld();
    reachYard(w);
    const [x, y] = rubbleBlocks(w)[0];
    assert.equal(w.canEnter(x, y), true, "the top of the pile is open: it has depth");
    assert.equal(w.canEnter(x, y + 1), false, "its front is solid");
});

test("no sequence of buttons breaks the story", () => {
    const w = createWorld();
    const actions = ["up", "down", "left", "right", "a", "a", "b", "start"];
    let seed = 7;
    const next = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff);
    for (let i = 0; i < 6000; i += 1) {
        const action = actions[next() % actions.length];
        if (next() % 3 === 0) w.game.input.release(action);
        else w.game.input.press(action);
        advance(w, 1 + (next() % 4));
        assert.ok(w.story.cleared <= RUBBLE_GOAL);
        assert.ok(w.story.parts.length <= 1);
    }
});

test("it draws without throwing, in every state", () => {
    globalThis.OffscreenCanvas = class {
        constructor(width, height) {
            this.width = width;
            this.height = height;
        }
        getContext() {
            return { createImageData: (w, h) => ({ data: { set() {} }, width: w, height: h }), putImageData() {} };
        }
    };
    const calls = [];
    const ctx = new Proxy({}, { get: (_, name) => (name === "drawImage" ? () => calls.push("image") : () => {}), set: () => true });
    const w = createWorld();
    w.game.render(ctx);
    reachYard(w);
    for (let i = 0; i < BOOK_AT; i += 1) {
        clearOne(w);
        w.game.render(ctx);
    }
    w.game.render(ctx);
    assert.ok(calls.length > 0);
});
