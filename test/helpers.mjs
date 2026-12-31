// Shared by the opening tests: driving the real world with real input, one 1/60 s frame at a time, and the steps of the day as moves.
import { CARDBOARD, HER_PILES, HOME_PILES } from "../src/places/index.ts";
import { BOOK_AT } from "../src/story/index.ts";
import assert from "node:assert/strict";

export const FRAME = 1 / 60;
export const TILE = 16;
export const STEP = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

/** Everyone who has spoken in each world, as the helpers drive it: kept frame by frame, so a stroller who answers an A meant for something else is heard too. */
const HEARD = new WeakMap();
/** The ids of everyone who has spoken so far in this world (Nour included). */
export const heard = (w) => new Set(HEARD.get(w) ?? []);

export const advance = (w, frames = 1) => {
    let ids = HEARD.get(w);
    if (!ids) HEARD.set(w, (ids = new Set()));
    for (let i = 0; i < frames; i += 1) {
        w.game.advance(FRAME);
        const id = w.story.busy ? w.story.dialogue.line?.speaker : undefined;
        if (id) ids.add(id);
    }
};
/** Lets a fade between two places finish. */
export const settle = (w) => {
    for (let i = 0; i < 400 && w.transitioning(); i += 1) advance(w);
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
export const DOORWAYS = new Set(["5,7", "6,7", "13,11", "14,11", "23,4"]);
export const open = (w, x, y) => w.canEnter(x, y) && !(w.place() === "camp" && DOORWAYS.has(`${x},${y}`));

/** Turns the hero to face a way with one frame's press: she may move a step's worth of pixels, but never off her tile. */
export const turn = (w, dir) => {
    const tile = [w.hero.tx, w.hero.ty];
    w.game.input.press(dir);
    advance(w);
    w.game.input.release(dir);
    advance(w, 2);
    assert.equal(w.hero.facing, dir, `she faces ${dir}`);
    assert.deepEqual([w.hero.tx, w.hero.ty], tile, "turning leaves her on her tile");
};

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
export const stepToward = (w, x, y, avoid = new Set()) => {
    const key = (px, py) => `${px},${py}`;
    const from = new Map([[key(w.hero.tx, w.hero.ty), null]]);
    const queue = [[w.hero.tx, w.hero.ty]];
    while (queue.length && !from.has(key(x, y))) {
        const [cx, cy] = queue.shift();
        for (const [dir, [dx, dy]] of Object.entries(STEP)) {
            const nx = cx + dx;
            const ny = cy + dy;
            if (!from.has(key(nx, ny)) && open(w, nx, ny) && !avoid.has(key(nx, ny))) {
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
    // A tile the hero cannot really enter although it looks open (the ground behind a tent, whose front is shut) is avoided from then on.
    const avoid = new Set();
    let stalled;
    for (let i = 0; i < 300 && !(w.hero.tx === x && w.hero.ty === y); i += 1) {
        let dir;
        try {
            dir = stepToward(w, x, y, avoid);
        } catch (error) {
            // A neighbour strolling across the only way: give them a moment to move on.
            if (i > 40) throw error;
            advance(w, 30);
            continue;
        }
        const [dx, dy] = STEP[dir];
        // Aim at the next tile's own pixel, not 16 pixels on: over a long way the steps would otherwise add up to a whole tile of drift.
        const pixels = dx ? Math.abs((w.hero.tx + dx) * TILE - w.hero.x) : Math.abs((w.hero.ty + dy) * TILE - w.hero.y);
        const before = [w.hero.x, w.hero.y];
        walk(w, dir, Math.max(1, pixels));
        if (w.hero.x === before[0] && w.hero.y === before[1]) {
            advance(w, 30);
            const next = `${w.hero.tx + dx},${w.hero.ty + dy}`;
            if (stalled === next) avoid.add(next);
            stalled = next;
        }
    }
    assert.deepEqual([w.hero.tx, w.hero.ty], [x, y], `got to (${x}, ${y})`);
};

/** Stands next to a tile (or a square of `size` tiles whose top-left is here), then walks up flush against it and faces it. */
export const faceTile = (w, x, y, size = 1) => {
    for (const [dir, [dx, dy]] of Object.entries(STEP)) {
        // Every tile along the side of the square it is faced from, looking in.
        for (let k = 0; k < size; k += 1) {
            const sx = dx === 0 ? x + k : dx > 0 ? x - 1 : x + size;
            const sy = dy === 0 ? y + k : dy > 0 ? y - 1 : y + size;
            if (!open(w, sx, sy)) continue;
            // A way to the side may be walled in (a neighbour strolls about): try the next side then.
            try {
                goTo(w, sx, sy);
            } catch {
                continue;
            }
            walk(w, dir, TILE); // up against it: it cannot be walked on, so this stops flush and faces it
            return;
        }
    }
    throw new Error(`nowhere to stand to face (${x}, ${y})`);
};

/** Reads the dialogue to its end, choosing `pick` (an index) at a choice. Returns who spoke in it. */
export const talk = (w, pick = 0) => {
    const said = new Set();
    for (let i = 0; i < 2000 && w.story.busy; i += 1) {
        const d = w.story.dialogue;
        if (d.line?.speaker) said.add(d.line.speaker);
        if (d.complete && d.line?.choices) {
            for (let n = 0; n < pick; n += 1) tap(w, "down");
        }
        tap(w, "a");
    }
    advance(w, 3);
    assert.equal(w.story.busy, false, "the talk ended");
    return said;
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
export const leaveTent = (w, watch) => {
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
    talk(w); // her mother tells her to eat
    // Her mother passes her bread, it flies across and Nour eats it by herself: the olives fill.
    assert.equal(w.story.phase, "tent", "she sets out only once she has eaten");
    for (let i = 0; i < 600 && !w.story.busy; i += 1) {
        advance(w);
        watch?.();
    }
    assert.equal(w.story.stamina, 6.5, "65%: there is little food, so she is never quite full");
    talk(w);
    assert.equal(w.story.phase, "errand");
};

/** Walks out of the family tent through the gap in its near wall: Nour is in the camp, at the tent's door. */
export const outside = (w) => {
    leaveTent(w);
    stepOut(w);
};

/** Once the tent scene is over: walks out of the family tent through the gap in its near wall, into the camp at its door. */
export const stepOut = (w) => {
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

/** The tile someone stands on, found by their feet the way the world finds the hero's (`tx` and `ty` in `src/world/world.ts`). */
export const tileOf = (p) => [Math.floor((p.x + TILE / 2) / TILE), Math.floor((p.y + TILE - 2) / TILE)];

/** Walks up to a neighbour who stands still (in this room) and faces them, ready to press A. */
export const facePerson = (w, id) => {
    const p = w.people().find((q) => q.id === id);
    assert.ok(p, `${id} is here`);
    const [x, y] = tileOf(p);
    faceTile(w, x, y, 1);
};

/**
 * Walks to a neighbour in the camp, faces them and speaks, reading what they say. One who strolls may have moved on, or be boxed in for a
 * moment, by the time she is there, and someone else may answer instead: she hears them out and walks up to the one she wants again.
 */
export const speakTo = (w, id) => {
    assert.ok(
        w.people().some((q) => q.id === id),
        `${id} is here`
    );
    let said = new Set();
    for (let tries = 0; tries < 12 && !said.has(id); tries += 1) {
        if (tries > 0) advance(w, 30);
        try {
            facePerson(w, id);
        } catch (error) {
            // Only a way that is blocked for now is tried again.
            if (!/nowhere to stand|a way to|got to/.test(error.message)) throw error;
            continue;
        }
        tap(w, "a");
        said = talk(w);
    }
    assert.ok(said.has(id), `${id} answers`);
    // Mazen holds out her phone: it flies to her, and when it lands she is glad of it (a second talk).
    if (id === "mazen" && w.story.errand === "battery") {
        for (let i = 0; i < 300 && !w.story.busy; i += 1) advance(w);
        talk(w);
    }
};

/** From the camp into the blue tent, up against Huda and facing her (she stands at (3, 3)). */
export const faceHuda = (w) => {
    if (w.place() !== "blue") {
        assert.equal(w.place(), "camp", "the blue tent is walked into from the camp");
        goTo(w, 14, 12);
        walk(w, "up", 24);
    }
    assert.equal(w.place(), "blue");
    faceTile(w, 3, 3, 1);
};

/** Back into the blue tent from the camp and face Huda. */
export const toHuda = (w) => {
    faceHuda(w);
    tap(w, "a");
    talk(w);
};

/** Keeps what she holds in her bag (the key E). */
export const keep = (w) => tap(w, "b");

/** Where to stand beside the piece of cardboard `i` lying in the camp: the way to face it, and the offset of the open tile beside it. */
const cardboardSide = (w, i) =>
    [
        ["down", 0, -1],
        ["up", 0, 1],
        ["right", -1, 0],
        ["left", 1, 0]
    ].find(([, dx, dy]) => open(w, CARDBOARD[i].x + dx, CARDBOARD[i].y + dy));

/** Stands beside the piece of cardboard `i` lying in the camp, and turns to face it (it lies on open ground, so she does not walk on). */
export const faceCardboard = (w, i, side = cardboardSide(w, i)) => {
    const [dir, dx, dy] = side;
    goTo(w, CARDBOARD[i].x + dx, CARDBOARD[i].y + dy);
    // Two pixels towards it, not `turn`: from the middle of the tile beside it, A's reach falls just short of the piece, and the step that
    // closes the gap can tip her feet onto its tile (the world finds her tile by her feet), so her tile is not checked here.
    walk(w, dir, 2);
};

/**
 * Whether someone is on the piece of cardboard `i`, the tile she faces to pick it up, where A would answer them instead: their box (the
 * one `personAt` in `src/world/interact.ts` answers for) overlaps the tile, even if they are mostly on the next one.
 */
const onCardboard = (w, i) =>
    w.people().some((p) => {
        const x = CARDBOARD[i].x * TILE;
        const y = CARDBOARD[i].y * TILE;
        return p.x < x + TILE && p.x + TILE > x && p.y + 2 < y + TILE && p.y + TILE + 2 > y;
    });

/**
 * Faces the piece of cardboard `i` and picks it up with A, first giving anyone strolling across it a moment to move on. A neighbour who
 * answers all the same is heard out, and she tries again.
 */
export const pickCardboard = (w, i, side = cardboardSide(w, i)) => {
    for (let tries = 0; tries < 5 && !w.story.cardboardTaken.includes(i); tries += 1) {
        faceCardboard(w, i, side);
        for (let k = 0; k < 40 && onCardboard(w, i); k += 1) advance(w, 15);
        tap(w, "a");
        talk(w); // a neighbour, if one answered, or what she says of it
        advance(w, 60); // the piece flies to her hands
    }
    assert.equal(w.story.cardboardTaken.includes(i), true, `piece ${i} picked up`);
};

/** Picks up each piece of cardboard lying in the camp: stands beside it, faces it and presses A. */
export const gatherCardboard = (w) => {
    for (let i = 0; i < CARDBOARD.length; i += 1) pickCardboard(w, i, cardboardSide(w, i));
};

/** From the camp into the classroom tent, up against Amal and facing her. */
export const faceAmal = (w) => {
    if (w.place() !== "school") {
        assert.equal(w.place(), "camp", "the classroom tent is walked into from the camp");
        // Reem and Dina stroll in front of the classroom tent and can stand in its way for a while: wait for them to move on.
        for (let i = 0; ; i += 1) {
            try {
                goTo(w, 23, 5);
                break;
            } catch (error) {
                if (i >= 10) throw error;
                advance(w, 120);
            }
        }
        walk(w, "up", 24); // the doorway, between the stools
    }
    assert.equal(w.place(), "school");
    facePerson(w, "amal");
};

/** Facing Amal in the classroom tent: asks her for a pencil (choosing `pick`) and it flies across to Nour's hands. */
export const takePencil = (w, pick = 0) => {
    tap(w, "a");
    talk(w, pick);
    advance(w, 60); // it flies across from her hand to Nour's
    assert.equal(w.story.items.pencil, 1, "a pencil lent");
};

/** Walks out of the classroom tent through the gap in its near wall, into the camp in front of it. */
export const leaveSchool = (w) => {
    goTo(w, 3, 4);
    walk(w, "down", 30);
    assert.equal(w.place(), "camp", "out of the classroom");
};

/** Into the classroom tent, and a pencil from Amal. Leaves the hero back in the camp, in front of the tent. */
export const getPencil = (w, pick = 0) => {
    faceAmal(w);
    takePencil(w, pick);
    leaveSchool(w);
};

/**
 * The favours for the camp, then the map: Huda's kettle to Yousef, Sami's battery to Mazen at the solar station (and Nour's phone back),
 * then Huda, who cannot give hers away: cardboard from the camp, a pencil from Amal at the classroom tent, and the two of them copy it at
 * her table. Leaves the hero in the blue tent with the map in hand.
 */
export const getMap = (w) => {
    toGather(w);
    leaveBlue(w);
    gatherCardboard(w);
    getPencil(w);
    backToHudaAndCopy(w);
};

/**
 * To the open ground in front of Mazen's station, round the east side of the orange tent (the shortest way brushes its corner). Sami is a
 * long walk away now, so there are a few ways in; a tile the hero stalls on is left out and the next is tried.
 */
export const toStation = (w) => {
    let last;
    for (const [x, y] of [
        [14, 16],
        [15, 16],
        [14, 17],
        [16, 17]
    ]) {
        try {
            goTo(w, x, y);
            return;
        } catch (error) {
            last = error;
        }
    }
    throw last;
};

/** The favours for the camp, then Huda, who will show the map but cannot give hers away. Leaves the hero in the blue tent, her errand 'gather'. */
export const toGather = (w) => {
    askHuda(w);
    assert.equal(w.story.hasMap, false, "no map yet: the kettle comes first");
    leaveBlue(w);
    speakTo(w, "yousef");
    assert.equal(w.story.errand, "sami");
    assert.equal(w.story.carryingKettle, false);
    speakTo(w, "sami");
    assert.equal(w.story.errand, "battery");
    assert.equal(w.story.carrying, "battery");
    toStation(w);
    speakTo(w, "mazen");
    assert.equal(w.story.errand, "return");
    assert.equal(w.story.carrying, undefined);
    assert.equal(w.story.hasPhone, true);
    toStation(w);
    toHuda(w); // she cannot give hers away: another copy is needed
    assert.equal(w.story.errand, "gather");
    assert.equal(w.story.hasMap, false);
};

/** With the cardboard and the pencil in the bag: back into Huda's tent, and the two copy the map at her table. Leaves the hero in the blue tent. */
export const backToHudaAndCopy = (w) => {
    faceHuda(w);
    copyWithHuda(w);
};

/** Facing Huda with the cardboard and the pencil: hands them over, and the two copy the map at her table. Leaves the hero in the blue tent. */
export const copyWithHuda = (w) => {
    tap(w, "a");
    // she is given everything in her hands: the cardboard and the pencil go to her together
    advance(w, 90);
    talk(w); // "sit beside me": they walk to the table and copy it
    copyThrough(w);
    assert.equal(w.story.phase, "map");
    assert.equal(w.story.hasMap, true);
};

/** Watches the two of them walk to the table and work (nothing for the player to do), then reads Huda's last words. */
export const copyThrough = (w) => {
    assert.ok(w.story.copying, "copying begins");
    for (let i = 0; i < 2400 && !w.story.busy && w.story.phase !== "map"; i += 1) advance(w);
    talk(w);
};

/** Huda hands the pencil back with the map: it flies to Nour's hands. She takes it to Amal, who is glad of it, and walks out again. */
export const returnPencil = (w) => {
    advance(w, 120);
    assert.equal(w.story.held.includes("pencil"), true, "Huda gave the pencil back");
    leaveBlue(w);
    faceAmal(w);
    tap(w, "a");
    talk(w);
    assert.equal(w.story.items.pencil ?? 0, 0, "given back");
    leaveSchool(w);
};

/**
 * Plays the opening for real: the tent, the camp, Huda's blue tent, the map, and the jump to the old house. Leaves the hero in the yard,
 * ready to clear.
 */
export const reachYard = (w) => {
    getMap(w);
    returnPencil(w);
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
    assert.equal(w.hero.ty, 13, "in Fig Lane, the houses ahead");
};

/** Looks at the blue-doored house: she knows it is hers, and the rubble can be cleared. */
export const findHome = (w) => {
    faceTile(w, 13, 3);
    tap(w, "a");
    talk(w);
    assert.equal(w.story.homeFound, true);
};

/** Faces the next of her piles of rubble (in the lane, or inside her house), the one `clearOne` clears. Returns its [x, y]. */
export const facePile = (w) => {
    const list = w.place() === "home" ? HOME_PILES : HER_PILES;
    const mine = list.find(([x, y]) => rubbleBlocks(w).some(([bx, by]) => bx === x && by === y));
    assert.ok(mine, "one of her piles is left");
    faceTile(w, mine[0], mine[1], 2);
    return mine;
};

/** Clears one of her piles of rubble by facing it, pressing A and watching her work until it is gone. Returns its [x, y]. */
export const clearOne = (w) => {
    const mine = facePile(w);
    const [x, y] = mine;
    tap(w, "a");
    for (let i = 0; i < 400 && rubbleBlocks(w).some(([bx, by]) => bx === x && by === y); i += 1) advance(w);
    advance(w, 3);
    return mine;
};

/** Clears piles until the book comes up, reads it through the fade and Salma's talk (choosing `pick`), and leaves her with the keyboard in
 *  her hands. Says what it saw on the way, as `play` does. */
export const throughSalma = (w, pick = 0) => {
    for (let i = 0; i < BOOK_AT; i += 1) {
        clearOne(w);
        if (i < BOOK_AT - 1) play(w, pick);
    }
    return play(w, pick);
};

/** Walks up to her front door (once it is clear) and in: the yard fades to the room, and the first thing she says is read through. */
export const enterHome = (w) => {
    goTo(w, 15, 6);
    walk(w, "up", TILE);
    advance(w, 3);
    settle(w);
    assert.equal(w.place(), "home", "she is inside her house");
    talk(w);
};

const press = (w, action) => {
    w.game.input.press(action);
    advance(w);
    w.game.input.release(action);
    advance(w);
};

/**
 * Plays whatever is going on on its own until nothing has happened for two seconds: reads each line (choosing `pick` at a choice), lets
 * the fades, flights and Salma's walk run, and shuts the contact book. Says what it saw on the way.
 */
export const play = (w, pick = 0, max = 12000) => {
    const seen = { fade: false, speakers: new Set(), held: new Set(), lines: [] };
    let idle = 0;
    for (let i = 0; i < max && idle < 120; i += 1) {
        if (w.transitioning()) seen.fade = true;
        for (const id of w.story.held) seen.held.add(id);
        if (w.story.bookOpen) {
            seen.book = true;
            press(w, "a");
            idle = 0;
        } else if (w.story.contactsOpen) {
            seen.contacts = true;
            press(w, "a");
            idle = 0;
        } else if (w.story.busy) {
            const d = w.story.dialogue;
            seen.speakers.add(d.line?.speaker);
            if (d.line?.text && !seen.lines.includes(d.line.text)) seen.lines.push(d.line.text);
            if (d.complete && d.line?.choices) for (let n = 0; n < pick; n += 1) press(w, "down");
            press(w, "a");
            idle = 0;
        } else if (w.story.salma || w.transitioning() || w.story.body.beat) {
            advance(w);
            idle = 0;
        } else {
            advance(w);
            idle += 1;
        }
    }
    return seen;
};
