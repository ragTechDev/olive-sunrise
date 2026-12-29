// The opening, the map and travelling between the camp and the house. Plays the real world headlessly (`pnpm test`).
import assert from "node:assert/strict";
import test from "node:test";
import { createWorld } from "../src/world/index.ts";
import { PILES } from "../src/places/index.ts";
import {
    advance,
    settle,
    tap,
    rubbleBlocks,
    walk,
    goTo,
    talk,
    outside,
    getMap,
    faceTile,
    toGather,
    leaveBlue,
    gatherCardboard,
    getPencil
} from "./helpers.mjs";
import { TRAVEL_HOURS } from "../src/systems/day-clock/tuning.ts";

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
    assert.equal(rubbleBlocks(w).length, PILES.length, "in Fig Lane");
    assert.equal(w.story.marked, true);
    talk(w);
    assert.equal(w.story.phase, "clearing");
    assert.match(w.story.quest, /Find your old house/);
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

test("a trip between the camp and Fig Lane takes an hour of the day each way, and never runs past the dark", () => {
    const w = createWorld();
    getMap(w);
    const before = w.story.clock.hour;
    tap(w, "start");
    tap(w, "left");
    tap(w, "a");
    advance(w, 3);
    settle(w);
    assert.equal(w.place(), "house");
    assert.ok(Math.abs(w.story.clock.hour - before - TRAVEL_HOURS) < 0.2, "an hour has gone by the time she arrives");
    // Back again: another hour.
    talk(w);
    const mid = w.story.clock.hour;
    tap(w, "start");
    w.story.markCamp();
    advance(w, 3);
    settle(w);
    assert.equal(w.place(), "camp");
    assert.ok(w.story.clock.hour - mid >= TRAVEL_HOURS - 0.05, "and an hour back");
    w.story.clock.set(1, 18.5);
    tap(w, "start");
    tap(w, "left");
    tap(w, "a");
    advance(w, 3);
    settle(w);
    assert.ok(w.story.clock.hour <= 21.001, "the clock holds in the dark");
});

test("Huda gives the pencil back with the map, and Amal's heart fills when Nour returns it", () => {
    const w = createWorld();
    getMap(w);
    advance(w, 120); // the pencil flies across from Huda's table
    assert.equal(w.story.items.pencil, 1, "the pencil is hers again");
    assert.equal(w.story.held.includes("pencil"), true, "in her hands");
    const before = w.story.relationships.find((r) => r.id === "amal")?.points ?? 0;
    goTo(w, 3, 4);
    walk(w, "down", 30);
    goTo(w, 23, 5);
    walk(w, "up", 24);
    assert.equal(w.place(), "school");
    const amal = w.people().find((p) => p.id === "amal");
    faceTile(w, Math.round(amal.x / 16), Math.round(amal.y / 16), 1);
    tap(w, "a");
    talk(w);
    assert.equal(w.story.items.pencil ?? 0, 0, "given back");
    const after = w.story.relationships.find((r) => r.id === "amal")?.points ?? 0;
    assert.ok(after > before && after >= 3, `a whole heart (${before} to ${after})`);
});

/** Plays on to the moment Nour has been given the map, and taps through what is said until the box about the map is up. */
const untilMapBox = (w) => {
    toGather(w);
    leaveBlue(w);
    gatherCardboard(w);
    getPencil(w);
    goTo(w, 14, 12);
    walk(w, "up", 24);
    faceTile(w, 3, 3, 1);
    tap(w, "a");
    advance(w, 90);
    talk(w); // "sit beside me"
    for (let i = 0; i < 2400 && !w.story.busy && w.story.phase !== "map"; i += 1) advance(w);
    for (let i = 0; i < 400 && !w.story.notice; i += 1) tap(w, "a");
};

test("the map is shown moving to the icon on first receipt: a box, then the flight, and the icon only once it lands", () => {
    const w = createWorld();
    untilMapBox(w);
    assert.match(`${w.story.notice.title} ${w.story.notice.item}`, /received map/i, "a card tells her she has the map");
    assert.equal(w.story.notice.icon, "map");
    assert.equal(w.story.dialogue.active, false, "it is a card in the middle of the screen, not a speaker's line");
    assert.equal(w.save(), undefined, "nothing is kept while it is open");
    assert.equal(w.story.hasMap, true);
    assert.equal(w.story.mapIconShown, false, "no icon while the box is up");
    advance(w, 60);
    assert.equal(w.story.mapIconShown, false, "the box waits for the player");
    // Dismiss it (a tap moves the words on): the map leaves her hands for the icon.
    tap(w, "a");
    assert.equal(w.story.notice, undefined, "A puts the card away");
    assert.equal(w.story.mapIconShown, false, "the map is in the air: no icon yet");
    assert.equal(w.save(), undefined, "and it is no moment to keep the game");
    advance(w, 120);
    assert.equal(w.story.mapIconShown, true, "the icon appears when the map lands");
    assert.ok(w.save(), "a quiet moment again");
});

test("the map's journey to the icon plays once: a game loaded after it shows the icon at once and plays nothing", () => {
    const w = createWorld();
    untilMapBox(w);
    tap(w, "a");
    while (w.story.busy) tap(w, "a");
    advance(w, 120);
    const text = w.save();
    assert.ok(text);
    const b = createWorld();
    assert.equal(b.load(text), true);
    assert.equal(b.story.mapIconShown, true);
    advance(b, 3);
    assert.equal(b.save() !== undefined, true, "no flight begins by itself");
    assert.equal(b.story.busy, false, "and no box is said again");
});

test("an older save that has the map keeps its icon", () => {
    const w = createWorld();
    getMap(w);
    advance(w, 120);
    assert.equal(w.story.mapIconShown, true);
    const saved = JSON.parse(w.save());
    delete saved.story.state.mapStowed;
    const b = createWorld();
    assert.equal(b.load(JSON.stringify(saved)), true);
    assert.equal(b.story.mapIconShown, true);
});
