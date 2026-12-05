// Day 1, the world itself: walls, walking, collisions and drawing. Plays the real world headlessly (`pnpm test`).
import assert from "node:assert/strict";
import test from "node:test";
import { queryCell } from "@ragtechdev/pixel-sprites";
import { createWorld } from "../src/game/index.ts";
import { hiddenByTent } from "../src/game/rooms.ts";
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

test("the hero can go behind the tent, all the way to its back: only its front blocks, and its doorway is open", () => {
    const w = createWorld();
    outside(w);
    // Neighbours stroll about, so wait until nobody is standing in the doorway to look at the tent itself.
    for (let i = 0; i < 1800 && !(w.canEnter(5, 7) && w.canEnter(6, 7) && w.canEnter(5, 5) && w.canEnter(5, 6)); i += 1) advance(w);
    assert.equal(w.canEnter(5, 5), true, "the peak row is open");
    assert.equal(w.canEnter(5, 6), true, "so is the body: it has depth");
    assert.equal(w.canEnter(4, 7), false, "the front is solid");
    assert.equal(w.canEnter(5, 7), true, "the doorway is open on the left of the middle");
    assert.equal(w.canEnter(6, 7), true, "and on the right: the drawn door is centred between them");
    goTo(w, 4, 6);
    assert.deepEqual([w.hero.tx, w.hero.ty], [4, 6], "walked there, behind the tent");
});

test("the hero walks right up to the front of the tent from behind, and up to the back of the kettle", () => {
    const w = createWorld();
    outside(w);
    goTo(w, 4, 6); // left of the doorway, which is in the middle of the tent
    walk(w, "down", 40);
    // The tent's front starts 8 pixels above its bottom edge (y = 128), and the feet are the lowest 4 of the 16.
    assert.equal(w.hero.y + 16, 120, "stopped with the feet against the front of the tent");
    const k = createWorld();
    reachYard(k);
    goTo(k, 9, 8);
    walk(k, "down", 40);
    // The kettle blocks its lowest 4 pixels only.
    assert.ok(k.hero.y + 16 > 9 * 16 + 8 && k.hero.y + 16 <= 9 * 16 + 12, `stopped just behind the kettle, feet at ${k.hero.y + 16}`);
    assert.ok(k.hero.y < 9 * 16, "and stands over the kettle's tile, not above it");
});

test("the hero cannot walk through the tent from behind, by the doorway or anywhere else", () => {
    const w = createWorld();
    outside(w);
    // The doorway is the two tiles at the foot of the tent's middle, (5, 7) and (6, 7). Walk down it from behind, from the row above the
    // tent's front.
    goTo(w, 4, 6);
    walk(w, "right", 24);
    walk(w, "down", 60);
    // The lintel across the doorway starts at y = 112, so the feet stop above it.
    assert.ok(w.hero.y + 16 <= 7 * 16, `stopped at the lintel, not out the door (y = ${w.hero.y})`);
    // And from the left of the door, down through the front.
    const v = createWorld();
    outside(v);
    goTo(v, 4, 6);
    walk(v, "down", 60);
    assert.ok(v.hero.y < 7 * 16, `stopped at the front, not through it (y = ${v.hero.y})`);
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

test("someone behind a tent is out of sight, under its roof, and never drawn running on it", () => {
    const w = createWorld();
    outside(w);
    const map = w.map();
    const feet = (tx, ty) => ({ x: tx * 16 + 3, y: ty * 16 + 12, width: 10, height: 4 });
    // Nour's tent is 4 x 3 tiles at (4, 5): its peak and body are behind its front, which is the bottom 8 pixels of its last row.
    assert.equal(hiddenByTent(map, feet(5, 5)), true, "behind the peak");
    assert.equal(hiddenByTent(map, feet(5, 6)), true, "behind the body");
    assert.equal(hiddenByTent(map, feet(5, 8)), false, "in front of it they are seen");
    assert.equal(hiddenByTent(map, feet(5, 4)), false, "and just behind its back edge, beyond the roof, they are seen");
    assert.equal(hiddenByTent(map, feet(8, 6)), false, "and beside it");
    // The hero can go behind the tent: she is simply not drawn there.
    goTo(w, 4, 6);
    assert.equal(
        hiddenByTent(map, { x: w.hero.x + 3, y: w.hero.y + 12, width: 10, height: 4 }),
        true,
        "Nour behind her tent is out of sight"
    );
});
