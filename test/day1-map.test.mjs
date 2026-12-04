// Day 1, the map and travelling between the camp and the house. Plays the real world headlessly (`pnpm test`).
import assert from "node:assert/strict";
import test from "node:test";
import { createWorld } from "../src/game/index.ts";
import { RUBBLE_GOAL } from "../src/story/index.ts";
import { advance, settle, tap, rubbleBlocks, walk, goTo, talk, outside, getMap } from "./helpers.mjs";

test("choosing the house on the map takes her there at once, from inside a tent, and the clearing begins", () => {
    const w = createWorld();
    getMap(w);
    assert.equal(w.place(), "blue");
    tap(w, "start");
    tap(w, "left");
    tap(w, "a");
    advance(w, 3);
    settle(w);
    assert.equal(w.place(), "house");
    assert.equal(rubbleBlocks(w).length, RUBBLE_GOAL, "in the old yard");
    assert.equal(w.story.marked, true);
    talk(w);
    assert.equal(w.story.phase, "clearing");
    assert.equal(w.story.quest, "Clear 6 pieces of rubble: 0 of 6.");
});

test("the camp and the old house are different worlds: walking never gets from one to the other, only the map does", () => {
    const w = createWorld();
    getMap(w);
    goTo(w, 3, 4);
    walk(w, "down", 30); // out of the blue tent
    assert.equal(w.place(), "camp");
    // Every way out of the camp's edges: walk as far as possible in each direction.
    for (const dir of ["left", "up", "right", "down"]) {
        walk(w, dir, 600);
        assert.equal(w.place(), "camp", `walking ${dir} stays in the camp`);
    }
    assert.equal(rubbleBlocks(w).length, 0, "no rubble in the camp");
    assert.equal(w.story.phase, "map", "and the walk skipped nothing");
    // The map takes her there, and back.
    tap(w, "start");
    assert.equal(w.story.mapCursor, "camp", "the head starts over where she is");
    tap(w, "right");
    assert.equal(w.story.mapCursor, "camp", "nothing is further east that she can go to");
    tap(w, "left");
    assert.equal(w.story.mapCursor, "house", "an arrow moves the head to the house");
    tap(w, "a");
    advance(w, 3);
    settle(w);
    assert.equal(w.place(), "house");
    talk(w);
    for (const dir of ["right", "down", "up"]) {
        walk(w, dir, 600);
        assert.equal(w.place(), "house", `walking ${dir} stays at the house`);
    }
    tap(w, "start");
    assert.equal(w.story.mapOpen, true);
    w.story.markCamp();
    advance(w, 3);
    settle(w);
    assert.equal(w.place(), "camp", "the map takes her back to the camp");
    assert.deepEqual([w.hero.tx, w.hero.ty], [6, 8], "by her family's tent");
});

test("going from one place to another fades the screen, and Nour waits while it does", () => {
    const w = createWorld();
    outside(w);
    goTo(w, 14, 12);
    w.game.input.press("up");
    let faded = false;
    for (let i = 0; i < 200 && w.place() === "camp"; i += 1) {
        advance(w);
        if (w.place() !== "camp") break;
        if (w.transitioning()) {
            faded = true;
            const y = w.hero.y;
            advance(w, 2);
            if (w.place() !== "camp") break;
            assert.ok(w.hero.y >= y - 1, "she does not walk on while the screen darkens");
        }
    }
    w.game.input.release("up");
    assert.equal(faded, true, "the screen fades before she is moved");
    assert.equal(w.place(), "blue");
    settle(w);
    assert.equal(w.transitioning(), false);
});

test("on the map, the head moves between places with the arrows, the mouse points, A chooses and choosing where she is shuts the map", () => {
    const w = createWorld();
    getMap(w);
    tap(w, "start");
    assert.equal(w.story.mapCursor, "camp");
    w.story.pointMap("house");
    assert.equal(w.story.mapCursor, "house", "pointing moves it");
    tap(w, "right");
    assert.equal(w.story.mapCursor, "camp");
    tap(w, "up");
    assert.equal(w.story.mapCursor, "camp", "no place that way");
    tap(w, "a");
    assert.equal(w.story.mapOpen, false, "choosing the place she is at only shuts the map");
    assert.equal(w.story.takeTrip(), undefined, "and takes her nowhere");
    tap(w, "start");
    w.story.chooseMap("house");
    assert.equal(w.story.takeTrip(), "house", "a click on a place takes her there");
    assert.equal(w.story.mapHere, "house");
});
