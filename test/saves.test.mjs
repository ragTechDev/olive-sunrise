// Saving and loading: a game kept at a quiet moment comes back as it was (story, time, place, the rubble left in the lane), and never mid-sentence.
import assert from "node:assert/strict";
import test from "node:test";
import { createWorld } from "../src/world/index.ts";
import { createSaves, AUTO } from "../src/saves.ts";
import { advance, clearOne, enterHome, findHome, heapCount, play, reachYard, rubbleBlocks, tap } from "./helpers.mjs";

/** A stand-in for the browser's localStorage. */
const storage = () => {
    const data = new Map();
    return {
        getItem: (k) => data.get(k) ?? null,
        setItem: (k, v) => void data.set(k, String(v)),
        removeItem: (k) => void data.delete(k),
        get length() {
            return data.size;
        },
        key: (i) => [...data.keys()][i] ?? null
    };
};

const midway = () => {
    const w = createWorld();
    reachYard(w);
    findHome(w);
    clearOne(w);
    play(w);
    clearOne(w);
    play(w);
    tap(w, "b");
    return w;
};

test("a game saved in Fig Lane loads into a fresh world exactly as it was", () => {
    const w = midway();
    const store = storage();
    assert.equal(createSaves(w, store).save(), true);
    const b = createWorld();
    assert.equal(createSaves(b, store).load(), true);
    assert.equal(b.place(), "house");
    assert.deepEqual([b.hero.x, b.hero.y, b.hero.facing], [w.hero.x, w.hero.y, w.hero.facing]);
    assert.equal(b.story.cleared, 2);
    assert.equal(b.story.homeFound, true);
    assert.equal(b.story.clock.hour, w.story.clock.hour);
    assert.deepEqual(b.story.bag, w.story.bag);
    assert.deepEqual(rubbleBlocks(b), rubbleBlocks(w), "the same rubble is left");
    assert.equal(heapCount(b), heapCount(w), "and the same heap");
    // And she can go on: the next pile clears in the loaded world.
    clearOne(b);
    play(b);
    assert.equal(b.story.cleared, 3);
});

test("a game saved inside her house loads back inside, with the same fallen ceiling left", () => {
    const w = createWorld();
    reachYard(w);
    findHome(w);
    for (let i = 0; i < 3; i += 1) {
        clearOne(w);
        play(w);
        tap(w, "b");
        play(w);
    }
    enterHome(w);
    clearOne(w);
    play(w);
    advance(w, 60); // the find has settled in her hands
    const store = storage();
    assert.equal(createSaves(w, store).save(), true);
    const b = createWorld();
    assert.equal(createSaves(b, store).load(), true);
    assert.equal(b.place(), "home");
    assert.equal(b.story.cleared, 4);
    assert.match(b.story.quest, /Look through the house/, "she has been in");
    assert.deepEqual(rubbleBlocks(b), rubbleBlocks(w));
    assert.equal(rubbleBlocks(b).length, 2);
});

test("a saved game goes on to the end of the day: the map, the opening and the story are all as they were", () => {
    const w = midway();
    const store = storage();
    createSaves(w, store).save("stage");
    const b = createWorld();
    assert.equal(createSaves(b, store).load("stage"), true);
    assert.equal(b.story.openingTime, undefined, "the opening is not played again");
    assert.equal(b.story.hasMap, true);
    advance(b, 120);
    assert.equal(b.story.busy, false, "nothing starts by itself");
    assert.equal(b.story.phase, w.story.phase);
});

test("nothing is saved mid-sentence, in the tent, or in the opening", () => {
    const fresh = createWorld();
    const saves = createSaves(fresh, storage());
    assert.equal(saves.save(), false, "the opening");
    const w = createWorld();
    reachYard(w);
    assert.equal(createSaves(w, storage()).save(), true, "a quiet moment");
    const s = createSaves(w, storage());
    w.story.itemArrived("tin-scrap"); // she is saying what she found
    assert.equal(s.save("x"), false, "mid-sentence");
    assert.equal(s.has("x"), false);
});

test("slots are named, listed and cleared; a broken or old save is refused and changes nothing", () => {
    const w = midway();
    const store = storage();
    const saves = createSaves(w, store);
    saves.save();
    saves.save("before-salma");
    assert.deepEqual(saves.list(), [AUTO, "before-salma"]);
    assert.equal(saves.has("before-salma"), true);
    saves.clear("before-salma");
    assert.deepEqual(saves.list(), [AUTO]);
    const b = createWorld();
    const bad = createSaves(b, store);
    assert.equal(bad.import("junk", "not json"), true);
    assert.equal(bad.load("junk"), false);
    assert.equal(bad.import("old", JSON.stringify({ version: 0 })), true);
    assert.equal(bad.load("old"), false);
    assert.equal(bad.load("missing"), false);
    assert.equal(b.place(), "tent", "nothing changed");
});

test("the ready-made Fig Lane stage opens at the arrival, with every pile still there and her house not yet found", async () => {
    const { readFileSync } = await import("node:fs");
    const text = readFileSync(new URL("../dev/stages/ch1/fig-lane.json", import.meta.url), "utf8");
    const w = createWorld();
    assert.equal(w.load(text), true, "run `pnpm stages` if the saved shape changed");
    assert.equal(w.place(), "house");
    assert.equal(w.story.phase, "clearing");
    assert.equal(w.story.homeFound, false);
    assert.equal(w.story.hasMap, true);
    assert.equal(w.story.openingTime, undefined);
    assert.equal(rubbleBlocks(w).length, 9);
    findHome(w);
    clearOne(w);
    play(w);
    assert.equal(w.story.cleared, 1, "and she can go on from there");
});

test("every ready-made stage opens, is quiet, and the game goes on from it", async () => {
    const { readdirSync, readFileSync } = await import("node:fs");
    const root = new URL("../dev/stages/", import.meta.url);
    const names = readdirSync(root, { recursive: true }).filter((f) => f.endsWith(".json"));
    assert.ok(names.length > 1, "stages found");
    for (const file of names) {
        const w = createWorld();
        assert.equal(w.load(readFileSync(new URL(file, root), "utf8")), true, `${file}: run \`pnpm stages\` if the saved shape changed`);
        assert.equal(w.story.openingTime, undefined, `${file}: the opening is not played again`);
        advance(w, 120);
        assert.equal(w.story.busy, false, `${file}: nothing starts by itself`);
    }
});
