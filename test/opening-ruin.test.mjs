// The opening, the old house's yard: clearing rubble, the book and Salma. Plays the real world headlessly (`pnpm test`).
import assert from "node:assert/strict";
import test from "node:test";
import { mapTileSize, tileAt } from "@ragtechdev/pixel-sprites";
import { createWorld } from "../src/world/index.ts";
import { HER_PILES, HOME_PILES } from "../src/places/index.ts";
import { BOOK_AT, HOME_GOAL, LAPTOP_AT, RUBBLE_GOAL } from "../src/story/index.ts";
import {
    rubbleBlocks,
    heapCount,
    talk,
    reachYard,
    findHome,
    clearOne,
    enterHome,
    advance,
    faceTile,
    goTo,
    walk,
    settle,
    tap,
    play
} from "./helpers.mjs";

test("it is a ruin: no grass, no tall grass and no trees anywhere", () => {
    const w = createWorld();
    const size = mapTileSize(w.map());
    const tiles = new Set();
    for (let y = 0; y < size.height; y += 1) for (let x = 0; x < size.width; x += 1) tiles.add(tileAt(w.map(), x, y));
    assert.ok(!tiles.has("grass") && !tiles.has("tall_grass"), [...tiles].join());
    assert.ok(!w.map().objects.some((o) => o.id === "tree" || o.id === "fruit_tree" || o.id === "flower"));
});

/** Reaches the street and finds her house. */
const atHome = () => {
    const w = createWorld();
    reachYard(w);
    findHome(w);
    return w;
};

/** Clears piles until the book comes up, reads it through the fade and Salma's talk, and leaves her with the keyboard (in her hands). */
const throughSalma = (w, pick = 0) => {
    for (let i = 0; i < BOOK_AT; i += 1) {
        clearOne(w);
        if (i < BOOK_AT - 1) play(w, pick);
    }
    return play(w, pick);
};

test("walking into Fig Lane asks her to look at the doors; the rubble waits until she knows which house is hers", () => {
    const w = createWorld();
    reachYard(w);
    assert.equal(w.story.phase, "clearing");
    assert.match(w.story.quest, /Find your old house/);
    assert.equal(w.story.homeFound, false);
});

test("each neighbour's house gives a clue, and her own is told by its blue door", () => {
    const w = createWorld();
    reachYard(w);
    faceTile(w, 1, 3);
    tap(w, "a");
    assert.equal(w.story.busy, true);
    assert.match(w.story.dialogue.line.text, /green door/);
    talk(w);
    assert.equal(w.story.homeFound, false);
    findHome(w);
    assert.match(w.story.quest, /rubble/i);
});

test("the pile she works at shrinks piece by piece before it is gone, and the heap by her house grows", () => {
    const w = atHome();
    const [x, y] = [13, 6];
    faceTile(w, x, y, 2);
    tap(w, "a");
    const counts = new Set();
    for (let i = 0; i < 400 && rubbleBlocks(w).some(([bx, by]) => bx === x && by === y); i += 1) {
        advance(w);
        counts.add(w.map().objects.find((o) => o.id === "rock_pile" && o.x === x && o.y === y)?.count);
    }
    assert.ok(counts.size > 3, `it shrank in steps: ${[...counts].join()}`);
    advance(w, 3);
    assert.equal(w.story.cleared, 1);
    assert.equal(
        rubbleBlocks(w).some(([bx, by]) => bx === x && by === y),
        false
    );
    assert.equal(heapCount(w), 1);
});

test("she can clear her own rubble before she has found which house is hers, and the neighbours' rubble is theirs", () => {
    const w = createWorld();
    reachYard(w);
    assert.equal(w.story.homeFound, false);
    clearOne(w);
    assert.equal(w.story.cleared, 1, "clearing is not locked behind finding the house");
    play(w);
    tap(w, "b");
    assert.match(w.story.quest, /Clear the rubble/);
    const before = rubbleBlocks(w).length;
    faceTile(w, 2, 7, 2);
    tap(w, "a");
    talk(w);
    assert.equal(rubbleBlocks(w).length, before, "the neighbours' pile stays");
});

test("clearing the three piles at her door is how she comes to know the house is hers", () => {
    const w = createWorld();
    reachYard(w);
    for (let i = 0; i < RUBBLE_GOAL; i += 1) {
        clearOne(w);
        play(w);
        tap(w, "b");
        play(w);
    }
    assert.equal(w.story.homeFound, true);
    assert.equal(w.story.doorOpen, true);
    enterHome(w);
});

test("under the third pile is the book: she holds it, reads it through a slow fade, and Salma comes out of the yellow door", () => {
    const w = atHome();
    const hour = w.story.clock.hour;
    const seen = throughSalma(w, 1);
    assert.ok(seen.held.has("book"), "the book is in her hands");
    assert.equal(seen.book, true, "it opened for her to read, like the newspaper, before she read on");
    assert.equal(w.story.bookOpen, false, "and it was shut again");
    assert.ok(seen.fade, "the fade for the reading");
    assert.equal(
        w.story.pages.some((p) => p.id === "book"),
        false,
        "no notebook page for the book"
    );
    assert.ok(w.story.clock.hour > hour, "time passed while she read");
    assert.ok(seen.speakers.has("salma"));
    assert.equal(w.story.answer, "teach");
    assert.equal(w.story.phase, "parts");
    assert.ok(w.story.contacts.includes("salma"), "numbers swapped");
    assert.equal(w.story.salma, undefined, "she has gone back in");
});

test("what comes up out of the rubble is in her hands, not her pockets, until she keeps it", () => {
    const w = atHome();
    clearOne(w);
    play(w);
    assert.deepEqual(w.story.held, ["tin-scrap"], "even the first pile gives something");
    tap(w, "b");
    clearOne(w); // the second pile gives copper
    for (let i = 0; i < 400 && !w.story.busy; i += 1) advance(w);
    assert.equal(w.story.busy, true, "she says what she found");
    assert.equal(w.story.dialogue.line.emote, "exclamation");
    play(w);
    assert.deepEqual(w.story.held, ["copper-scrap"]);
    assert.equal(w.story.items["copper-scrap"], 1);
    assert.equal(w.story.bagUsed, 1, "only the tin is in her pockets");
    tap(w, "b");
    assert.equal(w.story.bagUsed, 2);
});

test("Salma and Nour were in different tent cities; they swap numbers and the contact book can be opened", () => {
    const w = atHome();
    const seen = throughSalma(w, 0);
    assert.ok(
        seen.lines.some((l) => /tent city/.test(l)),
        "they say they were apart"
    );
    assert.ok(
        seen.lines.some((l) => /number/.test(l)),
        "numbers swapped"
    );
    assert.ok(
        seen.lines.some((l) => /catch up with you soon/.test(l)),
        "she says goodbye"
    );
    assert.equal(seen.contacts, true, "the first choice opened the contact book");
    tap(w, "c");
    assert.equal(w.story.contactsOpen, false, "tap does nothing here: C is a key, not an action");
    w.story.toggleContacts();
    assert.equal(w.story.contactsOpen, true, "and it can be opened again later");
    w.story.closeContacts();
});

test("the keyboard is kept in her pockets with B, and the warm answer works too", () => {
    const w = atHome();
    throughSalma(w, 0);
    assert.equal(w.story.answer, "warm");
    assert.ok(w.story.held.includes("keyboard"));
    tap(w, "b");
    assert.equal(w.story.held.includes("keyboard"), false);
    assert.equal(w.story.items.keyboard, 1);
});

test("three piles clear the door, and the book is under the last; she then walks in and clears the fallen ceiling to find her laptop", () => {
    const w = atHome();
    throughSalma(w);
    tap(w, "b");
    assert.equal(w.story.cleared, RUBBLE_GOAL);
    assert.equal(w.story.doorOpen, true);
    assert.equal(w.story.laptopFound, false, "the laptop is not out in the lane");
    assert.match(w.story.quest, /front door/i);
    enterHome(w);
    assert.match(w.story.quest, /Look through the house/);
    for (let i = RUBBLE_GOAL; i < LAPTOP_AT; i += 1) {
        const before = [...w.story.held];
        clearOne(w);
        const seen = play(w);
        if (i === LAPTOP_AT - 1) {
            assert.ok(seen.held.has("laptop"), "the laptop was in her hands");
            assert.deepEqual(
                w.story.held.filter((id, n) => id !== before[n]),
                ["laptop"],
                "and nothing else came up with it"
            );
        }
        tap(w, "b");
        play(w); // full pockets: she says so herself
    }
    assert.equal(w.story.cleared, LAPTOP_AT);
    assert.equal(w.story.laptopFound, true);
    assert.equal(w.place(), "home");
    assert.equal(rubbleBlocks(w).length, 0, "the room is clear");
    assert.ok(w.story.parts.includes("main board"));
});

test("the heap by her house grows with each of the three piles, and the ones inside add none", () => {
    const w = atHome();
    assert.equal(heapCount(w), 0, "no heap before anything is cleared");
    throughSalma(w);
    assert.equal(heapCount(w), BOOK_AT);
    tap(w, "b");
    assert.equal(w.map().objects.filter((o) => o.id === "rock_heap").length, 1, "one heap, not one per piece");
    assert.equal(rubbleBlocks(w).filter(([x, y]) => HER_PILES.some(([px, py]) => px === x && py === y)).length, 0);
});

test("the pile wedged in her doorway will not move until the two beside it are cleared", () => {
    const w = atHome();
    faceTile(w, 15, 6, 2);
    tap(w, "a");
    assert.equal(w.story.busy, true, "she says it is wedged");
    assert.match(w.story.dialogue.line.text, /wedged/);
    talk(w);
    assert.equal(w.story.cleared, 0);
    clearOne(w); // a side
    play(w);
    tap(w, "b");
    clearOne(w); // the other side
    play(w);
    tap(w, "b");
    assert.equal(w.story.cleared, 2);
    faceTile(w, 15, 6, 2);
    tap(w, "a");
    assert.equal(w.story.busy, false, "now she can work at it");
    assert.ok(w.work ?? true);
});

/** Whether the step in front of her door, (15, 6), can be walked to from where she arrives. */
const doorReachable = (w) => {
    const seen = new Set(["9,13"]);
    const queue = [[9, 13]];
    while (queue.length) {
        const [x, y] = queue.shift();
        for (const [dx, dy] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1]
        ]) {
            const key = `${x + dx},${y + dy}`;
            if (x + dx < 0 || y + dy < 0 || x + dx > 23 || y + dy > 15 || seen.has(key) || !w.canEnter(x + dx, y + dy)) continue;
            seen.add(key);
            queue.push([x + dx, y + dy]);
        }
    }
    return seen.has("15,6");
};

test("the rubble is heaped against her door: there is no way to the step until all three piles in front are cleared", () => {
    const w = atHome();
    assert.equal(doorReachable(w), false, "shut at the start");
    for (let i = 0; i < RUBBLE_GOAL; i += 1) {
        assert.equal(doorReachable(w), false, `still shut with ${i} piles cleared`);
        clearOne(w);
        play(w);
        tap(w, "b");
        play(w);
    }
    assert.equal(doorReachable(w), true, "open when all three are cleared");
});

test("the inside of the house is its own place: she goes in at the door and out through the doorway, and the rubble stays as she left it", () => {
    const w = atHome();
    for (let i = 0; i < RUBBLE_GOAL; i += 1) {
        clearOne(w);
        play(w);
        tap(w, "b");
        play(w);
    }
    enterHome(w);
    assert.equal(HOME_PILES.length, HOME_GOAL);
    clearOne(w);
    play(w);
    assert.equal(rubbleBlocks(w).length, HOME_GOAL - 1);
    // Out through the doorway in the near wall: back to the step in front of her door.
    goTo(w, 8, 12);
    walk(w, "down", 40);
    advance(w, 3);
    settle(w);
    assert.equal(w.place(), "house");
    // And in again: the same piles are left.
    enterHome(w);
    assert.equal(rubbleBlocks(w).length, HOME_GOAL - 1);
});
