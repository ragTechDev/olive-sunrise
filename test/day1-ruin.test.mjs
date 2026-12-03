// Day 1, the old house's yard: clearing rubble, the book and Salma. Plays the real world headlessly (`pnpm test`).
import assert from "node:assert/strict";
import test from "node:test";
import { mapTileSize, tileAt } from "@ragtechdev/pixel-sprites";
import { createWorld } from "../src/game/index.ts";
import { BOOK_AT, RUBBLE_GOAL } from "../src/story/index.ts";
import { rubbleBlocks, heapCount, talk, reachYard, clearOne } from "./helpers.mjs";

test("it is a ruin: no grass, no tall grass and no trees anywhere", () => {
    const w = createWorld();
    const size = mapTileSize(w.map());
    const tiles = new Set();
    for (let y = 0; y < size.height; y += 1) for (let x = 0; x < size.width; x += 1) tiles.add(tileAt(w.map(), x, y));
    assert.ok(!tiles.has("grass") && !tiles.has("tall_grass"), [...tiles].join());
    assert.ok(!w.map().objects.some((o) => o.id === "tree" || o.id === "fruit_tree" || o.id === "flower"));
});

test("walking into the ruin after marking the house starts the clearing of six pieces of rubble", () => {
    const w = createWorld();
    reachYard(w);
    assert.equal(w.story.phase, "clearing");
    assert.equal(w.story.quest, "Clear 6 pieces of rubble: 0 of 6.");
});

test("clearing rubble changes the map, and the first piece adds a page to the notebook", () => {
    const w = createWorld();
    reachYard(w);
    const before = w.map();
    clearOne(w);
    assert.equal(w.story.cleared, 1);
    assert.equal(rubbleBlocks(w).length, RUBBLE_GOAL - 1);
    assert.notEqual(w.map(), before, "a new map");
    assert.equal(rubbleBlocks({ map: () => before }).length, RUBBLE_GOAL, "the old map is untouched");
    assert.deepEqual(
        w.story.pages.map((p) => p.id),
        ["A1"]
    );
    assert.match(w.story.quest, /1 of 6/);
});

test("the book is under the fourth piece, then Salma calls over the wall, and the choice is kept", () => {
    const w = createWorld();
    reachYard(w);
    for (let i = 0; i < BOOK_AT; i += 1) {
        if (i === BOOK_AT - 1) assert.equal(w.story.busy, false);
        clearOne(w);
    }
    assert.equal(w.story.busy, true, "the book");
    assert.equal(w.story.dialogue.line.speaker, "Nour");
    talk(w, 1); // the second answer: only if she'll learn how it works
    assert.equal(w.story.answer, "teach");
    assert.equal(w.story.phase, "parts");
    assert.deepEqual(w.story.parts, ["keyboard"]);
    assert.equal(w.story.quest, "Find parts for a computer.");
    assert.deepEqual(
        w.story.pages.map((p) => p.id),
        ["A1", "book"]
    );
});

test("the warm answer works too, and the rest of the rubble can still be cleared", () => {
    const w = createWorld();
    reachYard(w);
    for (let i = 0; i < BOOK_AT; i += 1) clearOne(w);
    talk(w, 0);
    assert.equal(w.story.answer, "warm");
    clearOne(w);
    clearOne(w);
    assert.equal(w.story.cleared, RUBBLE_GOAL);
    assert.equal(rubbleBlocks(w).length, 0);
    assert.equal(w.story.busy, false);
    assert.deepEqual(w.story.parts, ["keyboard"], "clearing more does not undo anything");
});

test("each pile cleared adds a piece to the sorted heap by the wall, up to six", () => {
    const w = createWorld();
    assert.equal(heapCount(w), 0, "no heap before anything is cleared");
    reachYard(w);
    for (let i = 1; i <= RUBBLE_GOAL; i += 1) {
        clearOne(w);
        talk(w, 0);
        assert.equal(heapCount(w), i, `${i} pile(s) cleared, ${i} piece(s) in the heap`);
        assert.equal(w.map().objects.filter((o) => o.id === "rock_heap").length, 1, "one heap, not one per piece");
    }
    assert.equal(rubbleBlocks(w).length, 0);
});
