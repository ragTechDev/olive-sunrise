// Plays Day 1 headlessly: the real world, driven with real input, one 1/60 s frame at a time. Node runs the TypeScript directly.
import assert from "node:assert/strict";
import test from "node:test";
import { mapTileSize, queryCell, tileAt } from "@ragtechdev/pixel-sprites";
import { createWorld } from "../src/game/index.ts";
import { PAMPHLET } from "../content/ch1/day-1/tent.ts";
import { BOOK_AT, RUBBLE_GOAL } from "../src/story/index.ts";

const FRAME = 1 / 60;
const TILE = 16;
const STEP = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

const advance = (w, frames = 1) => {
    for (let i = 0; i < frames; i += 1) w.game.advance(FRAME);
};
/** Lets a fade between two places finish. */
const settle = (w) => {
    for (let i = 0; i < 120 && w.transitioning(); i += 1) advance(w);
};
const tap = (w, action) => {
    w.game.input.press(action);
    advance(w);
    w.game.input.release(action);
    advance(w);
    settle(w);
};

/** The piles of rubble that are still there, as [x, y] of each one's top-left tile. */
const rubbleBlocks = (w) => w.map().objects.filter((o) => o.id === "rock_pile").map((o) => [o.x, o.y]);

/** How many pieces the heap by the wall shows (none until the first pile is cleared). */
const heapCount = (w) => w.map().objects.find((o) => o.id === "rock_heap")?.count ?? 0;

// A tent's doorway is only a recess behind its front, a dead end that cannot be walked through, so the planner keeps out of it.
const DOORWAYS = new Set(["5,7", "6,7", "13,11", "14,11"]);
const open = (w, x, y) => w.canEnter(x, y) && !DOORWAYS.has(`${x},${y}`);

/** Holds a direction until the hero has gone `pixels` that way, or can go no further. */
const walk = (w, dir, pixels) => {
    const axis = dir === "left" || dir === "right" ? "x" : "y";
    const sign = dir === "left" || dir === "up" ? -1 : 1;
    const from = w.hero[axis];
    w.game.input.press(dir);
    for (let i = 0; i < 600 && (w.hero[axis] - from) * sign < pixels; i += 1) {
        const before = w.hero[axis];
        advance(w);
        if (w.hero[axis] === before && i > 2) break;
    }
    w.game.input.release(dir);
    advance(w, 2);
    settle(w);
};

/** The first step of the shortest open path from the hero's tile to (x, y), or undefined when the hero is there. */
const stepToward = (w, x, y) => {
    const key = (px, py) => `${px},${py}`;
    const from = new Map([[key(w.hero.tx, w.hero.ty), null]]);
    const queue = [[w.hero.tx, w.hero.ty]];
    while (queue.length && !from.has(key(x, y))) {
        const [cx, cy] = queue.shift();
        for (const [dir, [dx, dy]] of Object.entries(STEP)) {
            const nx = cx + dx;
            const ny = cy + dy;
            if (!from.has(key(nx, ny)) && open(w, nx, ny)) {
                from.set(key(nx, ny), [cx, cy, dir]);
                queue.push([nx, ny]);
            }
        }
    }
    assert.ok(from.has(key(x, y)), `a way to (${x}, ${y})`);
    const path = [];
    for (let at = from.get(key(x, y)); at; at = from.get(key(at[0], at[1]))) path.unshift(at[2]);
    return path[0];
};

/** Walks to a tile along the shortest open path, one tile at a time, with real input. Each step plans again from where the hero really is,
 *  because a step is a whole number of frames and a few pixels of it add up over a long way. */
const goTo = (w, x, y) => {
    for (let i = 0; i < 300 && !(w.hero.tx === x && w.hero.ty === y); i += 1) {
        const dir = stepToward(w, x, y);
        const [dx, dy] = STEP[dir];
        // Aim at the next tile's own pixel, not 16 pixels on: over a long way the steps would otherwise add up to a whole tile of drift.
        const pixels = dx ? Math.abs((w.hero.tx + dx) * TILE - w.hero.x) : Math.abs((w.hero.ty + dy) * TILE - w.hero.y);
        walk(w, dir, Math.max(1, pixels));
    }
    assert.deepEqual([w.hero.tx, w.hero.ty], [x, y], `got to (${x}, ${y})`);
};

/** Stands next to a tile, then walks up flush against it and faces it. */
const faceTile = (w, x, y, size = 1) => {
    for (const [dir, [dx, dy]] of Object.entries(STEP)) {
        const sx = x - dx;
        const sy = y - dy;
        // Not on the thing itself: the top of a pile is open (the hero can walk behind it), but this is about standing beside it.
        const inside = sx >= x && sx < x + size && sy >= y && sy < y + size;
        if (!inside && open(w, sx, sy)) {
            goTo(w, sx, sy);
            walk(w, dir, TILE); // up against it: it cannot be walked on, so this stops flush and faces it
            return;
        }
    }
    throw new Error(`nowhere to stand to face (${x}, ${y})`);
};

/** Reads the dialogue to its end, choosing `pick` (an index) at a choice. */
const talk = (w, pick = 0) => {
    for (let i = 0; i < 2000 && w.story.busy; i += 1) {
        const d = w.story.dialogue;
        if (d.complete && d.line?.choices) {
            for (let n = 0; n < pick; n += 1) tap(w, "down");
        }
        tap(w, "a");
    }
    advance(w, 3);
    assert.equal(w.story.busy, false, "the talk ended");
};

/** The father has given the newspaper to her mother: walks Nour to her and takes it (A, facing her). Reads what they say. */
const takeNewspaper = (w) => {
    assert.equal(w.story.newspaperWith, "mother", "her mother is holding it out");
    assert.equal(w.story.quest, "Mother is holding out the newspaper.");
    // Nour goes to her mother by herself: no key is pressed.
    for (let i = 0; i < 600 && w.story.newspaperWith === "mother"; i += 1) advance(w);
    assert.equal(w.story.newspaperWith, "nour", "Nour has it");
    talk(w);
};

/** Reads the tent scene to its end: the family, the father walking in (nobody speaks meanwhile), then the news. */
const leaveTent = (w) => {
    // The tent is shown quietly for a moment first.
    assert.equal(w.story.busy, false, "nobody speaks yet");
    for (let i = 0; i < 1200 && !w.story.busy; i += 1) advance(w);
    talk(w);
    assert.equal(w.story.fatherEntering, true, "the father walks in");
    advance(w, 300);
    assert.equal(w.story.fatherEntering, false);
    talk(w);
    takeNewspaper(w);
    assert.equal(w.story.pamphletOpen, true, "Nour takes the pamphlet and it opens");
    assert.equal(w.story.phase, "tent", "nothing moves on until it is put down");
    tap(w, "a");
    assert.equal(w.story.pamphletOpen, false);
    talk(w);
    assert.equal(w.story.phase, "errand");
};

/** Walks out of the family tent through the gap in its near wall: Nour is in the camp, at the tent's door. */
const outside = (w) => {
    leaveTent(w);
    assert.equal(w.place(), "tent");
    goTo(w, 3, 4);
    walk(w, "down", 30);
    assert.equal(w.place(), "camp", "out of the tent");
};

/** Walks out of the blue tent through the gap in its near wall, into the camp. */
const leaveBlue = (w) => {
    goTo(w, 3, 4);
    walk(w, "down", 30);
    assert.equal(w.place(), "camp", "out of the blue tent");
};

/** Goes into the blue tent and asks Huda for the map: she asks for a favour first and gives Nour her kettle. Leaves the hero in the blue tent, carrying it. */
const askHuda = (w) => {
    outside(w);
    goTo(w, 14, 12);
    walk(w, "up", 24); // the door: into the blue tent
    assert.equal(w.place(), "blue");
    faceTile(w, 3, 3, 1); // Huda is inside
    tap(w, "a");
    talk(w);
    assert.equal(w.story.errand, "kettle");
    assert.equal(w.story.carryingKettle, true);
};

/** Takes the kettle to Yousef in the camp, then back to Huda for the map. Leaves the hero in the blue tent with the map in hand. */
const getMap = (w) => {
    askHuda(w);
    assert.equal(w.story.hasMap, false, "no map yet: the kettle comes first");
    leaveBlue(w);
    const yousef = w.people().find((p) => p.id === "yousef");
    faceTile(w, Math.round(yousef.x / 16), Math.round(yousef.y / 16), 1);
    tap(w, "a");
    talk(w);
    assert.equal(w.story.errand, "return");
    assert.equal(w.story.carryingKettle, false);
    goTo(w, 14, 12);
    walk(w, "up", 24);
    assert.equal(w.place(), "blue");
    faceTile(w, 3, 3, 1);
    tap(w, "a");
    talk(w);
    assert.equal(w.story.phase, "map");
    assert.equal(w.story.hasMap, true);
};

/** Plays the opening for real: the tent, the camp, Huda's blue tent, the map, and the jump to the old house. Leaves the hero in the yard, ready to clear. */
const reachYard = (w) => {
    getMap(w);
    tap(w, "start"); // open the map
    assert.equal(w.story.mapOpen, true);
    tap(w, "a"); // choose the house: she is taken there at once
    advance(w, 3);
    settle(w);
    assert.equal(w.place(), "house");
    assert.equal(w.story.busy, true, "the ruin");
    talk(w);
    assert.equal(w.story.phase, "clearing");
    assert.deepEqual([w.hero.tx, w.hero.ty], [12, 9], "in the yard of the old house, not by walking");
};

/** Clears one piece of rubble by facing it and pressing A. */
const clearOne = (w) => {
    const [x, y] = rubbleBlocks(w)[0];
    faceTile(w, x, y, 2);
    tap(w, "a");
};

test("the day opens in the family tent, with the family talking, and nothing to do yet", () => {
    const w = createWorld();
    assert.equal(w.place(), "tent");
    assert.equal(w.story.phase, "tent");
    // The player gets a few quiet seconds to look at the tent before anyone speaks.
    assert.equal(w.story.busy, false);
    advance(w, 60);
    assert.equal(w.story.busy, false, "still quiet a second in");
    for (let i = 0; i < 1200 && !w.story.busy; i += 1) advance(w);
    assert.equal(w.story.busy, true);
    assert.equal(w.story.quest, "");
    const speakers = new Set();
    for (let i = 0; i < 2000 && w.story.busy; i += 1) {
        speakers.add(w.story.dialogue.line?.speaker);
        tap(w, "a");
    }
    assert.ok(!speakers.has("Father"), "the father has not spoken: he is still outside");
    assert.equal(w.story.fatherEntering, true);
    assert.equal(w.story.busy, false);
    advance(w, 300);
    for (let i = 0; i < 2000 && w.story.busy; i += 1) {
        speakers.add(w.story.dialogue.line?.speaker);
        tap(w, "a");
    }
    for (const who of ["Lina", "Mother", "Father"]) assert.ok(speakers.has(who), who);
    assert.equal(w.story.newspaperWith, "mother", "the father gave it to her mother");
    assert.equal(w.story.pamphletOpen, false, "it does not open until Nour has taken it");
    takeNewspaper(w);
    assert.equal(w.story.pamphletOpen, true, "the pamphlet opens after Nour takes it from her mother");
    assert.equal(w.story.phase, "tent");
    tap(w, "a");
    for (let i = 0; i < 2000 && w.story.busy; i += 1) tap(w, "a");
    assert.equal(w.story.phase, "errand");
    assert.match(w.story.quest, /ask around/i);
    assert.doesNotMatch(w.story.quest, /blue/, "the quest does not name the tent: the player asks the neighbours");
});

test("the pamphlet is friendly to everyone: it names no one who returned the land", () => {
    const text = [PAMPHLET.headline, PAMPHLET.subhead, ...PAMPHLET.paragraphs].join(" ");
    assert.match(PAMPHLET.headline, /Oliveland Is Back to Oliveans/);
    assert.match(text, /reconcil/i);
    assert.doesNotMatch(text, /\b(return(ed|s)?|gave|give|handed|surrender|retreat|withdr[ae]w|occup|enemy|army|forces|invad)/i);
    assert.equal(createWorld().story.pamphletOpen, false, "it is not open until Nour takes it");
});

test("after the news Nour can be walked about the tent and out through the gap into the camp", () => {
    const w = createWorld();
    leaveTent(w);
    const [x, y] = [w.hero.x, w.hero.y];
    w.game.input.press("right");
    advance(w, 6);
    w.game.input.release("right");
    advance(w, 1);
    assert.ok(w.hero.x !== x || w.hero.y !== y, "she walks");
    // The walls hold: left, up and the near wall beside the gap all stop her.
    walk(w, "up", 200);
    assert.ok(w.hero.y + 16 >= 28, "stopped at the back wall");
    assert.equal(w.place(), "tent");
    goTo(w, 3, 4);
    walk(w, "down", 30);
    assert.equal(w.place(), "camp");
    assert.deepEqual([w.hero.tx, w.hero.ty], [6, 8], "at her tent's door");
    assert.equal(rubbleBlocks(w).length, 0, "the rubble is at the old house, not in the camp");
});

test("the family stays in the tent, and each person says more than one thing", () => {
    const w = createWorld();
    leaveTent(w);
    const ids = w.people().map((p) => p.id).sort();
    assert.deepEqual(ids, ["father", "lina", "mother", "sister"]);
    const mother = w.people().find((p) => p.id === "mother");
    faceTile(w, Math.round(mother.x / 16), Math.round(mother.y / 16), 1);
    const said = [];
    for (let i = 0; i < 2; i += 1) {
        tap(w, "a");
        assert.equal(w.story.busy, true);
        said.push(w.story.dialogue.line.text);
        talk(w);
    }
    assert.notEqual(said[0], said[1], "she has more than one line");
});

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
        const p = w.people().find((q) => q.id === id);
        faceTile(w, Math.round(p.x / 16), Math.round(p.y / 16), 1);
        tap(w, "a");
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
    assert.equal(w.story.errand, "return");
    assert.equal(w.story.carryingKettle, false);
    assert.match(w.story.quest, /back to Huda/);
    // And back to Huda for the map.
    goTo(w, 14, 12);
    walk(w, "up", 24);
    faceTile(w, 3, 3, 1);
    tap(w, "a");
    talk(w);
    assert.equal(w.story.hasMap, true);
    assert.equal(w.story.phase, "map");
});

test("on a touch screen the map is the Start button on the controls, not M or a corner icon", () => {
    let touch = true;
    const w = createWorld(undefined, () => touch);
    getMap(w);
    assert.equal(w.story.quest, "Press the Start button on the controls and choose your old house.");
    touch = false;
    assert.match(w.story.quest, /press M/, "the words follow the window as it changes");
});

test("the blue tent has Huda inside: she gives the map, and it becomes an icon that opens a small world", () => {
    const w = createWorld();
    assert.equal(w.story.hasMap, false);
    getMap(w);
    assert.deepEqual(w.people().map((p) => p.id), ["huda"]);
    assert.equal(w.story.hasMap, true);
    assert.equal(w.story.quest, "Open the map in the corner (or press M) and choose your old house.");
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

test("choosing the house on the map takes her there at once, from inside a tent, and the clearing begins", () => {
    const w = createWorld();
    getMap(w);
    assert.equal(w.place(), "blue");
    tap(w, "start");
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
    for (const [x, y, what] of [[5, 7, "tent"], [8, 6, "panel"], [9, 6, "box"], [9, 9, "kettle"], [2, 7, "laptop"], [10, 11, "rubble"], [16, 7, "rubble"]]) {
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
    // The doorway is the two tiles at the foot of the tent's middle, (5, 7) and (6, 7). Walk down it from behind, from the row above the tent's front.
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

test("it is a ruin: no grass, no tall grass and no trees anywhere", () => {
    const w = createWorld();
    const size = mapTileSize(w.map());
    const tiles = new Set();
    for (let y = 0; y < size.height; y += 1) for (let x = 0; x < size.width; x += 1) tiles.add(tileAt(w.map(), x, y));
    assert.ok(!tiles.has("grass") && !tiles.has("tall_grass"), [...tiles].join());
    assert.ok(!w.map().objects.some((o) => o.id === "tree" || o.id === "fruit_tree" || o.id === "flower"));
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

test("walking into the ruin after marking the house starts the clearing of six pieces of rubble", () => {
    const w = createWorld();
    reachYard(w);
    assert.equal(w.story.phase, "clearing");
    assert.equal(w.story.quest, "Clear 6 pieces of rubble: 0 of 6.");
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

test("clearing rubble changes the map, and the first piece adds a page to the notebook", () => {
    const w = createWorld();
    reachYard(w);
    const before = w.map();
    clearOne(w);
    assert.equal(w.story.cleared, 1);
    assert.equal(rubbleBlocks(w).length, RUBBLE_GOAL - 1);
    assert.notEqual(w.map(), before, "a new map");
    assert.equal(rubbleBlocks({ map: () => before }).length, RUBBLE_GOAL, "the old map is untouched");
    assert.deepEqual(w.story.pages.map((p) => p.id), ["A1"]);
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
    assert.deepEqual(w.story.pages.map((p) => p.id), ["A1", "book"]);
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

test("the father never walks through Nour while he comes in", () => {
    const w = createWorld();
    for (let i = 0; i < 1200 && !w.story.busy; i += 1) advance(w);
    talk(w);
    assert.equal(w.story.fatherEntering, true);
    const apart = (a, b) => Math.abs(a.x - b.x) >= 10 || Math.abs(a.y - b.y) >= 4;
    for (let i = 0; i < 600 && w.story.fatherEntering; i += 1) {
        advance(w);
        const father = w.people().find((p) => p.id === "father");
        assert.ok(apart(father, w.hero), `frame ${i}: the father is apart from Nour`);
    }
});

test("Nour cannot walk across the family's bed, and can still talk to Lina lying on it", () => {
    const w = createWorld();
    leaveTent(w);
    goTo(w, 3, 4);
    walk(w, "left", 3 * TILE);
    assert.ok(w.hero.x >= 48 - 3, `stopped at the bed, not on it (x = ${w.hero.x})`);
    const lina = w.people().find((p) => p.id === "lina");
    faceTile(w, Math.round(lina.x / 16), Math.round(lina.y / 16), 1);
    tap(w, "a");
    assert.equal(w.story.busy, true, "Lina answers");
    assert.equal(w.story.dialogue.line.speaker, "Lina");
});

test("Nour cannot walk through Rana sitting on the rug", () => {
    const w = createWorld();
    leaveTent(w);
    goTo(w, 5, 4);
    walk(w, "up", 4 * TILE);
    const rana = w.people().find((p) => p.id === "sister");
    assert.ok(w.hero.y + 12 >= rana.y + 22 - 1, `stopped below Rana, not on her (y = ${w.hero.y})`);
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

test("the children and teenagers of the camp run about, and Yousef faces the player", () => {
    const w = createWorld();
    outside(w);
    const runners = ["omar", "tala", "yara", "karim", "hana"];
    const at = (id) => w.people().find((p) => p.id === id);
    for (const id of runners) assert.ok(at(id), `${id} is in the camp`);
    assert.equal(at("yousef").facing, "down", "Yousef faces forwards");
    const start = new Map(runners.map((id) => [id, { x: at(id).x, y: at(id).y }]));
    const far = new Map(runners.map((id) => [id, 0]));
    for (let i = 0; i < 1800; i += 1) {
        advance(w);
        for (const id of runners) far.set(id, Math.max(far.get(id), Math.abs(at(id).x - start.get(id).x) + Math.abs(at(id).y - start.get(id).y)));
    }
    for (const id of runners) assert.ok(far.get(id) >= 24, `${id} ran about (${far.get(id)} px from the start)`);
});

test("the quiet pause at the start of the day ends at once on any button, and the first words begin", () => {
    for (const action of ["a", "b", "start", "left"]) {
        const w = createWorld();
        advance(w, 30);
        assert.equal(w.story.busy, false, "quiet at first");
        w.game.input.press(action);
        advance(w, 2);
        w.game.input.release(action);
        advance(w, 2);
        assert.equal(w.story.busy, true, `${action} skips the pause`);
    }
    // Skipping again once the words have begun changes nothing: A just moves the text on.
    const w = createWorld();
    w.story.skipOpening();
    advance(w, 3);
    assert.equal(w.story.busy, true);
    w.story.skipOpening();
    assert.equal(w.story.busy, true);
});
