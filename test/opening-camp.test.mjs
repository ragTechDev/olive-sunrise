// The opening, the camp: the neighbours, the errand for the map and Huda's tent. Plays the real world headlessly (`pnpm test`).
import assert from "node:assert/strict";
import test from "node:test";
import { createWorld } from "../src/game/index.ts";
import { DOORS, campRows } from "../src/places/index.ts";
import { feetOf, overlap } from "../src/game/constants.ts";
import {
    advance,
    askHuda,
    tap,
    open,
    walk,
    goTo,
    faceTile,
    talk,
    outside,
    leaveBlue,
    leaveTent,
    getMap,
    speakTo,
    toHuda,
    toStation
} from "./helpers.mjs";

test("the camp is full of tents of every colour and people, some standing and some strolling about", () => {
    const w = createWorld();
    outside(w);
    const colours = new Set(w.map().tents.map((t) => t.config.color));
    assert.ok(colours.size >= 6, [...colours].join());
    assert.ok(colours.has("blue") && colours.has("red") && colours.has("yellow"));
    const start = w.people();
    assert.ok(start.length >= 6, "neighbours");
    advance(w, 60 * 40);
    const later = w.people();
    const moved = later.filter((p, i) => p.x !== start[i].x || p.y !== start[i].y);
    assert.ok(moved.length >= 2, "some stroll about");
    assert.ok(moved.length < start.length, "and some stand still");
    for (const p of later) assert.ok(w.canEnter(Math.round(p.x / 16) + 40, 0) !== undefined);
});

test("a neighbour answers with different words each time, ", () => {
    const w = createWorld();
    outside(w);
    const yousef = w.people().find((p) => p.id === "yousef");
    faceTile(w, Math.round(yousef.x / 16), Math.round(yousef.y / 16), 1);
    const said = new Set();
    for (let i = 0; i < 2; i += 1) {
        tap(w, "a");
        assert.equal(w.story.busy, true);
        assert.equal(w.story.dialogue.line.speaker, "Yousef");
        said.add(w.story.dialogue.line.text);
        talk(w);
    }
    assert.equal(said.size, 2);
    assert.equal(w.story.phase, "errand", "talking to a neighbour changes no step of the story");
});

test("the errand: a gossip trail points to Huda, who asks for a kettle to go to Yousef first; the map comes on her return", () => {
    const w = createWorld();
    outside(w);
    assert.equal(w.story.errand, "ask");
    assert.match(w.story.quest, /Ask around/);
    // No neighbour just hands the map over: the trail sends the player on, to Maryam and to Huda in the blue tent.
    const said = [];
    for (const id of ["dalia", "maryam"]) {
        // Neighbours stroll about (they did so while the opening played), so find them again if one has moved on by the time Nour arrives.
        const name = id[0].toUpperCase() + id.slice(1);
        for (let tries = 0; tries < 8 && w.story.dialogue.line?.speaker !== name; tries += 1) {
            if (w.story.busy) talk(w); // someone else was in the way: hear them out, then look again
            const p = w.people().find((q) => q.id === id);
            try {
                faceTile(w, Math.round(p.x / 16), Math.round(p.y / 16), 1);
            } catch {
                continue; // they strolled into the way as Nour came: look again
            }
            tap(w, "a");
        }
        said.push(w.story.dialogue.line.text);
        talk(w);
    }
    assert.match(said[0], /Maryam/, "Dalia sends the player to Maryam");
    assert.match(said[1], /Huda, in the blue tent/, "Maryam sends the player to Huda");
    assert.equal(w.story.errand, "ask", "talking changes no step");
    // Huda: the favour. The kettle flies from her hands to Nour's.
    goTo(w, 14, 12);
    walk(w, "up", 24);
    faceTile(w, 3, 3, 1);
    tap(w, "a");
    talk(w);
    assert.equal(w.story.errand, "kettle");
    assert.equal(w.story.carryingKettle, true);
    assert.equal(w.story.hasMap, false);
    assert.match(w.story.quest, /kettle to Yousef/);
    // Huda does not give the map while Nour still has the kettle.
    tap(w, "a");
    talk(w);
    assert.equal(w.story.hasMap, false, "the kettle comes first");
    assert.equal(w.story.errand, "kettle");
    // Yousef is given it.
    leaveBlue(w);
    const yousef = w.people().find((p) => p.id === "yousef");
    faceTile(w, Math.round(yousef.x / 16), Math.round(yousef.y / 16), 1);
    tap(w, "a");
    assert.equal(w.story.dialogue.line.speaker, "Nour");
    talk(w);
    assert.equal(w.story.errand, "sami", "Yousef sends her on to Sami");
    assert.equal(w.story.carryingKettle, false);
    assert.match(w.story.quest, /Sami/);
    // Huda still holds the map: the camp has not vouched for her yet.
    toHuda(w);
    assert.equal(w.story.hasMap, false, "one favour is not enough");
    leaveBlue(w);
    // Sami gives her his battery for Mazen, and Mazen shows her the station and gives back her phone.
    speakTo(w, "sami");
    assert.equal(w.story.errand, "battery");
    assert.equal(w.story.carrying, "battery");
    assert.match(w.story.quest, /Mazen/);
    toStation(w);
    speakTo(w, "mazen");
    assert.equal(w.story.errand, "return");
    assert.equal(w.story.carrying, undefined);
    assert.equal(w.story.hasPhone, true, "the phone comes back from Mazen's shelf");
    assert.match(w.story.quest, /back to Huda/);
    // And back to Huda for the map.
    toStation(w);
    toHuda(w);
    // She will show the map but cannot give hers away: another copy is needed first (cardboard, a pencil, an afternoon at her table).
    assert.equal(w.story.hasMap, false);
    assert.equal(w.story.errand, "gather");
    assert.match(w.story.quest, /cardboard/);
});

test("on a touch screen the map is the Start button on the controls, not M or a corner icon", () => {
    let touch = true;
    const w = createWorld(undefined, () => touch);
    getMap(w);
    assert.equal(w.story.quest, "Press the Start button on the controls and choose Fig Lane.");
    touch = false;
    assert.match(w.story.quest, /press M/, "the words follow the window as it changes");
});

test("the blue tent has Huda inside: she gives the map, and it becomes an icon that opens a small world", () => {
    const w = createWorld();
    assert.equal(w.story.hasMap, false);
    getMap(w);
    assert.deepEqual(
        w.people().map((p) => p.id),
        ["huda"]
    );
    assert.equal(w.story.hasMap, true);
    assert.equal(w.story.quest, "Open the map in the corner (or press M) and choose Fig Lane.");
    tap(w, "start");
    assert.equal(w.story.mapOpen, true, "the map opens");
    const at = [w.hero.x, w.hero.y];
    w.game.input.press("right");
    advance(w, 30);
    w.game.input.release("right");
    assert.deepEqual([w.hero.x, w.hero.y], at, "she waits while it is open");
    tap(w, "b");
    assert.equal(w.story.mapOpen, false);
    assert.equal(w.story.marked, false);
    assert.equal(w.place(), "blue", "closing it goes nowhere");
});

test("the blue tent can be entered from either side of its drawn doorway, not only the right", () => {
    for (const x of [212, 216, 220, 226]) {
        const w = createWorld();
        outside(w);
        goTo(w, 13, 12);
        walk(w, w.hero.x < x ? "right" : "left", Math.abs(x - w.hero.x));
        assert.ok(Math.abs(w.hero.x - x) <= 1, `standing at x = ${x} (got ${w.hero.x})`);
        walk(w, "up", 80);
        assert.equal(w.place(), "blue", `walking up at x = ${x} goes in`);
    }
});

test("the few children and teenagers who are out run about, and Yousef faces the player", () => {
    const w = createWorld();
    outside(w);
    const runners = ["tala", "karim", "hana"];
    const at = (id) => w.people().find((p) => p.id === id);
    for (const id of runners) assert.ok(at(id), `${id} is in the camp`);
    assert.equal(at("yousef").facing, "down", "Yousef faces forwards");
    const start = new Map(runners.map((id) => [id, { x: at(id).x, y: at(id).y }]));
    const far = new Map(runners.map((id) => [id, 0]));
    for (let i = 0; i < 1800; i += 1) {
        advance(w);
        for (const id of runners)
            far.set(id, Math.max(far.get(id), Math.abs(at(id).x - start.get(id).x) + Math.abs(at(id).y - start.get(id).y)));
    }
    for (const id of runners) assert.ok(far.get(id) >= 24, `${id} ran about (${far.get(id)} px from the start)`);
});

test("Tent City is big, with a classroom tent, a humanitarian tent, ruins and rubble, and a small cluster of trees", () => {
    const w = createWorld();
    outside(w);
    const map = w.map();
    assert.ok(map.tents.length >= 20, `tents: ${map.tents.length}`);
    const biggest = Math.max(...map.tents.map((t) => t.config.size ?? 4));
    const large = map.tents.filter((t) => t.config.size === biggest);
    assert.equal(biggest, 5);
    assert.ok(
        large.some((t) => t.config.color === "white"),
        "the humanitarian tent is the large white one"
    );
    assert.ok(large.length >= 2, "and the classroom is another large tent");
    assert.ok(
        map.objects.some((o) => o.id === "chalkboard"),
        "the classroom has its board outside"
    );
    assert.ok(map.buildings.filter((b) => b.config.damage === "ruin").length >= 2, "ruined houses stand here and there");
    assert.ok(map.objects.filter((o) => o.id === "rock_heap" || o.id === "rock").length >= 6, "with rubble and stones about");
    assert.ok(map.objects.filter((o) => o.id === "palm" || o.id === "fruit_olive").length >= 4, "and a few trees");
});

test("Tent City is by the sea: Nour can walk down the beach road to the water's edge, and the sea itself is shut", () => {
    const w = createWorld();
    outside(w);
    goTo(w, 34, 9);
    walk(w, "right", 80);
    assert.ok(w.hero.tx >= 34, `reached the beach (tile ${w.hero.tx})`);
    assert.equal(w.canEnter(w.hero.tx + 2, w.hero.ty), false, "the sea is solid");
    for (const x of [36, 38, 39]) assert.equal(w.canEnter(x, 9), false, `water at ${x}`);
});

test("the humanitarian tent is an exterior only for now: the family's, Huda's and the classroom tents have doors, and it has none", () => {
    assert.deepEqual(DOORS.map((d) => d.to).sort(), ["blue", "school", "tent"]);
    const w = createWorld();
    outside(w);
    for (const t of w.map().tents.filter((t) => t.config.size === 5 && t.config.color === "white")) {
        assert.ok(!DOORS.some((d) => d.tent.x === t.x && d.tent.y === t.y), `no door at (${t.x}, ${t.y})`);
    }
});

test("the ground by the sea is pale sand, with rubble in the earth round the ruins, and the sea is the only water", () => {
    for (const [i, row] of campRows.entries()) {
        const coast = row.indexOf("w");
        assert.ok(coast > 0, `row ${i} reaches the sea`);
        assert.equal(row[coast - 1], "a", `row ${i}: sand, not bare earth, meets the water`);
        assert.ok(
            !row.slice(0, coast).includes("w") &&
                row
                    .slice(coast)
                    .split("")
                    .every((c) => c === "w"),
            `row ${i}: the sea is one run to the edge`
        );
    }
    assert.ok(campRows.join("").includes("Q"), "rubble lies in the earth near the ruins");
});

test("coming out of the tent, nobody is standing on Nour, whenever she comes out, so neither is ever stuck", () => {
    for (const wait of [0, 40, 97, 160, 240, 333, 500, 777]) {
        const w = createWorld();
        leaveTent(w);
        advance(w, wait);
        goTo(w, 3, 4);
        walk(w, "down", 30);
        assert.equal(w.place(), "camp");
        const on = w.people().filter((p) => overlap(feetOf(p.x, p.y), feetOf(w.hero.x, w.hero.y)));
        assert.deepEqual(
            on.map((p) => p.id),
            [],
            `nobody on her after ${wait} frames`
        );
        const at = [w.hero.x, w.hero.y];
        walk(w, "right", 8);
        walk(w, "down", 8);
        assert.ok(w.hero.x !== at[0] || w.hero.y !== at[1], `she can move at once after ${wait} frames`);
    }
});

test("hearts: favours earn trust that only rises, the panel waits for the station, and a heart appears for each new one", () => {
    const w = createWorld();
    assert.deepEqual(w.story.relationships, [], "no one trusts her yet");
    assert.equal(w.story.heartsShown, false);
    assert.equal(w.story.heartPop, undefined);
    getMap(w);
    const by = Object.fromEntries(w.story.relationships.map((r) => [r.id, r]));
    assert.equal(by.yousef.hearts, 1, "the kettle earned Yousef's trust: a favour fills a heart");
    assert.equal(by.mazen.hearts, 0, "Mazen only talked with her: no favour, so a heart only begins to fill");
    assert.equal(by.mazen.points, 1, "a third of a heart, from a first chat");
    assert.equal(by.sami.hearts, 1, "but Sami's battery was a favour: his heart is full");
    assert.deepEqual([by.huda.hearts, by.huda.points], [1, 3], "and copying the map beside Huda filled hers, no more");
    assert.equal(w.story.heartsShown, true);
    assert.ok(w.story.heartPop, "a heart has just grown");
    const seq = w.story.heartPop.seq;
    advance(w, 600);
    assert.deepEqual(
        w.story.relationships.filter((r) => by[r.id]).map((r) => r.points),
        w.story.relationships.filter((r) => by[r.id]).map((r) => by[r.id].points),
        "trust never falls"
    );
    assert.equal(by.amal.hearts, 0, "the teacher's first chat only began her heart");
    assert.equal(by.amal.points, 1);
    assert.equal(w.story.heartPop.seq, seq, "nothing new is shown until another heart grows");
});

test("a heart event waits for trust: talking at the station only begins Mazen's heart, and the event needs a little more", () => {
    const w = createWorld();
    getMap(w);
    leaveBlue(w);
    toStation(w);
    speakTo(w, "mazen");
    const mazen = w.story.relationships.find((r) => r.id === "mazen");
    assert.equal(mazen.hearts, 0, "talking is not a favour: the heart is a third full");
    assert.equal(mazen.points, 1);
    w.story.clock.set(1, 16.5);
    advance(w, 2);
    speakTo(w, "mazen");
    assert.deepEqual(w.story.skills, [], "not enough trust yet: the event waits");
});

test("no order of asking breaks the errand: Sami and Mazen only answer the favour when it is theirs to answer", () => {
    const w = createWorld();
    outside(w);
    goTo(w, 14, 12);
    speakTo(w, "sami");
    assert.equal(w.story.errand, "ask", "Sami has nothing to give before Yousef has spoken");
    assert.equal(w.story.carrying, undefined);
    toStation(w);
    speakTo(w, "mazen");
    assert.equal(w.story.hasPhone, false, "and Mazen keeps the phone until the battery arrives");
    assert.equal(w.story.errand, "ask");
});

test("the first talk with Huda fills a third of a heart", () => {
    const w = createWorld();
    askHuda(w);
    const first = w.story.relationships.find((r) => r.id === "huda");
    assert.deepEqual([first.hearts, first.points], [0, 1]);
});

test("talking to any neighbour gives a third of a heart; a favour fills it to exactly one, with no extra third", () => {
    const w = createWorld();
    getMap(w);
    const by = Object.fromEntries(w.story.relationships.map((r) => [r.id, r]));
    assert.deepEqual([by.yousef.hearts, by.yousef.points], [1, 3], "the kettle filled Yousef's heart, no more");
    assert.deepEqual([by.sami.hearts, by.sami.points], [1, 3], "and Sami's");
    assert.equal(by.amal.points, 1, "the teacher: a chat");
    leaveBlue(w);
    speakTo(w, "maryam");
    const maryam = w.story.relationships.find((r) => r.id === "maryam");
    assert.deepEqual([maryam.hearts, maryam.points], [0, 1], "any neighbour she talks to starts a third");
});
