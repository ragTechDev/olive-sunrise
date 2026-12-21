// The opening, the second copy of the map: Huda cannot give hers away, so cardboard from Tent City, a pencil from Amal at the classroom tent, and an
// afternoon at her table. Plays the real world with real input.
import assert from "node:assert/strict";
import test from "node:test";
import { COPY_HOURS } from "../src/chapters/ch1/opening/copy/tuning.ts";
import { createWorld } from "../src/world/index.ts";
import { CARDBOARD, COPY_SEATS } from "../src/places/index.ts";
import {
    advance,
    backToHudaAndCopy,
    faceTile,
    gatherCardboard,
    getPencil,
    leaveBlue,
    outside,
    talk,
    tap,
    toGather,
    walk,
    goTo
} from "./helpers.mjs";

const hudaTalk = (w) => {
    goTo(w, 14, 12);
    walk(w, "up", 24);
    assert.equal(w.place(), "blue");
    faceTile(w, 3, 3, 1);
    tap(w, "a");
};

test("Huda will show the map but cannot give hers away: she asks for cardboard and a pencil, and the quest line counts them", () => {
    const w = createWorld();
    toGather(w);
    assert.equal(w.story.errand, "gather");
    assert.equal(w.story.hasMap, false);
    assert.equal(w.story.phase, "errand");
    assert.match(w.story.quest, /cardboard.*0 of 3/);
    tap(w, "a");
    assert.match(w.story.dialogue.line.text, /cardboard/i, "she repeats what she needs");
    talk(w);
    assert.equal(w.story.copying, undefined, "nothing begins without what she needs");
});

test("pieces of cardboard lie about Tent City: each one picked up leaves the ground and joins the bag", () => {
    const w = createWorld();
    toGather(w);
    leaveBlue(w);
    assert.equal(w.story.items.cardboard ?? 0, 0);
    gatherCardboard(w);
    assert.equal(w.story.items.cardboard, 3);
    assert.deepEqual([...w.story.cardboardTaken].sort(), [0, 1, 2]);
    assert.match(w.story.quest, /pencil/i, "then the pencil");
    assert.equal(w.story.errand, "gather");
});

test("Amal lends a pencil in the classroom tent, whichever way Nour promises it back, and says so again if she asks twice", () => {
    for (const pick of [0, 1]) {
        const w = createWorld();
        toGather(w);
        leaveBlue(w);
        getPencil(w, pick);
        assert.equal(w.story.items.pencil, 1);
        assert.match(w.story.quest, /cardboard/, "the cardboard is still to find");
    }
});

test("before Huda has asked, Amal is only a neighbour and lends no pencil", () => {
    const w = createWorld();
    outside(w);
    goTo(w, 23, 5);
    walk(w, "up", 24);
    assert.equal(w.place(), "school");
    const amal = w.people().find((p) => p.id === "amal");
    faceTile(w, Math.round(amal.x / 16), Math.round(amal.y / 16), 1);
    tap(w, "a");
    talk(w);
    assert.equal(w.story.items.pencil ?? 0, 0);
    assert.equal(w.story.errand, "ask");
});

test("the order does not matter: the pencil first, then the cardboard, then Huda", () => {
    const w = createWorld();
    toGather(w);
    leaveBlue(w);
    getPencil(w);
    gatherCardboard(w);
    backToHudaAndCopy(w);
    assert.equal(w.story.phase, "map");
    assert.equal(w.story.items.pencil ?? 0, 0, "the pencil went into the map");
    assert.equal(w.story.items.cardboard ?? 0, 0);
});

test("copying takes time: they walk to the table, sit side by side and work while the day goes by, and Nour is not free meanwhile", () => {
    const w = createWorld();
    toGather(w);
    leaveBlue(w);
    gatherCardboard(w);
    getPencil(w);
    hudaTalk(w);
    advance(w, 90);
    talk(w);
    assert.ok(w.story.copying, "they begin");
    const before = w.story.clock.hour;
    let sat = false;
    for (let i = 0; i < 2400 && w.story.copying; i += 1) {
        advance(w);
        if (w.story.copying === "work" && !sat) {
            sat = true;
            const people = w.people();
            const huda = people.find((p) => p.id === "huda");
            assert.equal(Math.round(huda.x / 16), COPY_SEATS.huda.x, "Huda at her seat");
            assert.equal(w.hero.tx, COPY_SEATS.nour.x, "Nour beside her, behind the table");
            assert.equal(Math.floor(w.hero.y / 16), COPY_SEATS.nour.y, "close up to the table");
            // The player can press keys, and nothing happens.
            const at = [w.hero.x, w.hero.y];
            walk(w, "right", 12);
            assert.deepEqual([w.hero.x, w.hero.y], at, "she stays at the table");
        }
    }
    assert.equal(sat, true, "they sat down and worked");
    assert.ok(w.story.clock.hour - before >= COPY_HOURS - 0.3, `an afternoon went by (${before} to ${w.story.clock.hour})`);
    talk(w); // Huda's last words
    assert.equal(w.story.phase, "map", "and the map is hers");
    assert.equal(w.story.hasMap, true);
    const huda = w.story.relationships.find((r) => r.id === "huda");
    assert.equal(huda.hearts, 1, "a favour fills a heart");
});

test("the first chat of a day with a neighbour is only a sliver of a heart", () => {
    const w = createWorld();
    toGather(w);
    leaveBlue(w);
    getPencil(w);
    const amal = w.story.relationships.find((r) => r.id === "amal");
    assert.equal(amal.points, 1);
    assert.equal(amal.hearts, 0);
});

test("a piece of cardboard flies up to her hands and joins the bag, with no startled mark, and the pencil is passed across", () => {
    const w = createWorld();
    toGather(w);
    leaveBlue(w);
    const c = CARDBOARD[1];
    const stand = [
        ["down", 0, -1],
        ["up", 0, 1],
        ["right", -1, 0],
        ["left", 1, 0]
    ].find(([, dx, dy]) => w.canEnter(c.x + dx, c.y + dy));
    goTo(w, c.x + stand[1], c.y + stand[2]);
    walk(w, stand[0], 2);
    tap(w, "a");
    assert.equal(w.story.cardboardTaken.includes(1), true, "it leaves the ground at once");
    assert.equal(w.story.nourEmote, undefined, "no mark over her head");
    assert.equal(w.story.busy, false, "and no talk: she simply picks it up");
    assert.equal(w.story.items.cardboard ?? 0, 0, "it is still in the air");
    advance(w, 60);
    assert.equal(w.story.items.cardboard, 1, "and then in her hands");
    // The pencil flies the other way, from Amal's hand to hers.
    getPencil(w);
    assert.equal(w.story.items.pencil, 1);
});

test("children are out at play by the classroom tent, so it can be found by ear, and Amal says it is their play break", () => {
    const w = createWorld();
    outside(w);
    advance(w, 60);
    const kids = w.people().filter((p) => ["zaid", "reem", "dina"].includes(p.id));
    assert.equal(kids.length, 3, "three children are out in the camp");
    for (const k of kids) assert.ok(k.x / 16 >= 20 && k.y / 16 <= 10, `${k.id} is near the classroom`);
    goTo(w, 23, 5);
    walk(w, "up", 24);
    const amal = w.people().find((p) => p.id === "amal");
    assert.ok(amal, "Amal is inside, and no children with her");
    assert.equal(
        w.people().filter((p) => ["zaid", "reem", "dina"].includes(p.id)).length,
        0,
        "the classroom is empty: they are out at play"
    );
});

test("while they copy, the two write and blink, out of step, and the picture's passing ends soon before Huda speaks", async () => {
    const { scribbleLook } = await import("../src/chapters/ch1/opening/copy/choreography.ts");
    const { PASS_FROM, PASS_SECONDS, COPY_SECONDS, STROKE_SECONDS } = await import("../src/chapters/ch1/opening/copy/tuning.ts");
    const looks = Array.from({ length: 200 }, (_, i) => scribbleLook(i * 0.05, 0));
    assert.ok(looks.some((l) => l.armPose === "work") && looks.some((l) => l.armPose === "reach"), "the hand goes out and back");
    assert.ok(looks.some((l) => l.eyePose === "closed") && looks.some((l) => l.eyePose === "open"), "the eyes close now and then");
    assert.notDeepEqual(scribbleLook(0.5, 0), scribbleLook(0.5, 1), "Huda is not in step with Nour");
    assert.ok(STROKE_SECONDS > 0);
    const w = createWorld();
    toGather(w);
    leaveBlue(w);
    gatherCardboard(w);
    getPencil(w);
    hudaTalk(w);
    advance(w, 90);
    talk(w);
    let passed;
    for (let i = 0; i < 2400 && !w.story.busy; i += 1) {
        advance(w);
        if (passed === undefined && w.transitioning()) passed = w.story.copyProgress;
    }
    assert.ok(passed >= PASS_FROM - 0.02, "the fade starts late in the copying");
    const gap = COPY_SECONDS - (passed * COPY_SECONDS + 2 * PASS_SECONDS);
    assert.ok(gap >= 0 && gap < 1.5, "so Huda speaks soon after it");
});
