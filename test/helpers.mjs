// Shared by the Day 1 tests: driving the real world with real input, one 1/60 s frame at a time, and the steps of the day as moves.
import assert from "node:assert/strict";

export const FRAME = 1 / 60;
export const TILE = 16;
export const STEP = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export const advance = (w, frames = 1) => {
    for (let i = 0; i < frames; i += 1) w.game.advance(FRAME);
};
/** Lets a fade between two places finish. */
export const settle = (w) => {
    for (let i = 0; i < 120 && w.transitioning(); i += 1) advance(w);
};
export const tap = (w, action) => {
    w.game.input.press(action);
    advance(w);
    w.game.input.release(action);
    advance(w);
    settle(w);
};

/** The piles of rubble that are still there, as [x, y] of each one's top-left tile. */
export const rubbleBlocks = (w) =>
    w
        .map()
        .objects.filter((o) => o.id === "rock_pile")
        .map((o) => [o.x, o.y]);

/** How many pieces the heap by the wall shows (none until the first pile is cleared). */
export const heapCount = (w) => w.map().objects.find((o) => o.id === "rock_heap")?.count ?? 0;

// A tent's doorway is only a recess behind its front, a dead end that cannot be walked through, so the planner keeps out of it.
export const DOORWAYS = new Set(["5,7", "6,7", "13,11", "14,11"]);
export const open = (w, x, y) => w.canEnter(x, y) && !DOORWAYS.has(`${x},${y}`);

/** Holds a direction until the hero has gone `pixels` that way, or can go no further. */
export const walk = (w, dir, pixels) => {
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
export const stepToward = (w, x, y) => {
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
export const goTo = (w, x, y) => {
    for (let i = 0; i < 300 && !(w.hero.tx === x && w.hero.ty === y); i += 1) {
        const dir = stepToward(w, x, y);
        const [dx, dy] = STEP[dir];
        // Aim at the next tile's own pixel, not 16 pixels on: over a long way the steps would otherwise add up to a whole tile of drift.
        const pixels = dx ? Math.abs((w.hero.tx + dx) * TILE - w.hero.x) : Math.abs((w.hero.ty + dy) * TILE - w.hero.y);
        const before = [w.hero.x, w.hero.y];
        walk(w, dir, Math.max(1, pixels));
        // A neighbour strolling across the way: give them a moment to move on.
        if (w.hero.x === before[0] && w.hero.y === before[1]) advance(w, 30);
    }
    assert.deepEqual([w.hero.tx, w.hero.ty], [x, y], `got to (${x}, ${y})`);
};

/** Stands next to a tile, then walks up flush against it and faces it. */
export const faceTile = (w, x, y, size = 1) => {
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
export const talk = (w, pick = 0) => {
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
export const takeNewspaper = (w) => {
    assert.equal(w.story.newspaperWith, "mother", "her mother is holding it out");
    assert.equal(w.story.quest, "Mother is holding out the newspaper.");
    // Nour goes to her mother by herself: no key is pressed.
    for (let i = 0; i < 600 && w.story.newspaperWith === "mother"; i += 1) advance(w);
    assert.equal(w.story.newspaperWith, "nour", "Nour has it");
    talk(w);
};

/** Reads the tent scene to its end: the family, the father walking in (nobody speaks meanwhile), then the news. */
export const leaveTent = (w) => {
    // The tent is shown quietly for a moment first.
    assert.equal(w.story.busy, false, "nobody speaks yet");
    for (let i = 0; i < 3000 && !w.story.busy; i += 1) advance(w);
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
export const outside = (w) => {
    leaveTent(w);
    assert.equal(w.place(), "tent");
    goTo(w, 3, 4);
    walk(w, "down", 30);
    assert.equal(w.place(), "camp", "out of the tent");
};

/** Walks out of the blue tent through the gap in its near wall, into the camp. */
export const leaveBlue = (w) => {
    goTo(w, 3, 4);
    walk(w, "down", 30);
    assert.equal(w.place(), "camp", "out of the blue tent");
};

/**
 * Goes into the blue tent and asks Huda for the map: she asks for a favour first and gives Nour her kettle. Leaves the hero in the blue
 * tent, carrying it.
 */
export const askHuda = (w) => {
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
export const getMap = (w) => {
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

/**
 * Plays the opening for real: the tent, the camp, Huda's blue tent, the map, and the jump to the old house. Leaves the hero in the yard,
 * ready to clear.
 */
export const reachYard = (w) => {
    getMap(w);
    tap(w, "start"); // open the map
    assert.equal(w.story.mapOpen, true);
    tap(w, "left"); // the head moves from the camp to the old house
    assert.equal(w.story.mapCursor, "house");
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
export const clearOne = (w) => {
    const [x, y] = rubbleBlocks(w)[0];
    faceTile(w, x, y, 2);
    tap(w, "a");
};
