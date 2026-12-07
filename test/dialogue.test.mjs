// Which lines a person says depends on where the story is: its phase, her hearts and the hour. Never a day number: the player sets the pace.
import assert from "node:assert/strict";
import test from "node:test";
import { linesFor } from "../src/story/dialogue.ts";

const errand = { chapter: 1, phase: "errand" };

test("during the errand, the gossip trail comes first, then what the person says on any day", () => {
    const { lines } = linesFor("dalia", errand);
    assert.match(lines[0], /committee's map/);
    assert.match(lines[1], /ropes/);
});

test("once the errand is over the gossip is no longer said", () => {
    const { lines } = linesFor("dalia", { ...errand, phase: "clearing" });
    assert.deepEqual(lines.length, 1);
    assert.match(lines[0], /ropes/);
});

test("the errand's talk is tied to the errand, not the day: still heard on a later day, gone once it is over", () => {
    const later = { ...errand, day: 4 };
    assert.match(linesFor("dalia", later).lines[0], /committee's map/);
    assert.ok(linesFor("dalia", { ...later, phase: "clearing" }).lines.every((l) => !/committee's map/.test(l)));
    assert.ok(linesFor("omar", later).lines.length > 0, "and talk that fits any time still is");
});

test("talk can wait for hearts or an hour of the day", () => {
    const sets = [
        { who: "x", when: { hearts: 2 }, lines: ["close"] },
        { who: "x", when: { hours: [16, 19] }, lines: ["evening"] }
    ];
    const say = (at) => linesFor("x", { ...errand, ...at }, sets, {}).lines;
    assert.deepEqual(say({}), []);
    assert.deepEqual(say({ hearts: { x: 1 } }), []);
    assert.deepEqual(say({ hearts: { x: 2, y: 0 } }), ["close"]);
    assert.deepEqual(say({ hour: 15 }), []);
    assert.deepEqual(say({ hour: 16 }), ["evening"]);
    assert.deepEqual(say({ hour: 19 }), [], "the end hour is not included");
});

test("the talk starts again when the set of lines changes, and not before", () => {
    const a = linesFor("maryam", errand);
    const b = linesFor("maryam", { ...errand, phase: "map" });
    assert.notEqual(a.key, b.key);
    assert.equal(a.key, linesFor("maryam", errand).key);
});

test("a more specific set is heard before a general one", () => {
    const sets = [
        { who: "x", lines: ["any time"] },
        { who: "x", when: { chapter: 1 }, lines: ["this chapter"] },
        { who: "x", when: { chapter: 1, phase: ["errand", "map"] }, lines: ["this chapter, on the errand"] }
    ];
    assert.deepEqual(linesFor("x", errand, sets, {}).lines, ["this chapter, on the errand", "this chapter", "any time"]);
});

test("someone with nothing to say has no lines, not a crash", () => {
    assert.deepEqual(linesFor("nobody", errand).lines, []);
});
