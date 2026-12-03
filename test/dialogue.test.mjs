// Which lines a person says depends on where the story is: the day, and the phase of it.
import assert from "node:assert/strict";
import test from "node:test";
import { linesFor } from "../src/story/dialogue.ts";

const errand = { chapter: 1, day: 1, phase: "errand" };

test("on Day 1, during the errand, the gossip trail comes first, then what the person says on any day", () => {
    const { lines } = linesFor("dalia", errand);
    assert.match(lines[0], /committee's map/);
    assert.match(lines[1], /ropes/);
});

test("once the errand is over the gossip is no longer said", () => {
    const { lines } = linesFor("dalia", { ...errand, phase: "clearing" });
    assert.deepEqual(lines.length, 1);
    assert.match(lines[0], /ropes/);
});

test("on another day, Day 1's talk is not said, and talk that fits any day still is", () => {
    const day2 = { chapter: 1, day: 2, phase: "errand" };
    assert.ok(linesFor("dalia", day2).lines.every((l) => !/committee's map/.test(l)));
    assert.ok(linesFor("omar", day2).lines.length > 0);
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
        { who: "x", when: { day: 1 }, lines: ["day one"] },
        { who: "x", when: { day: 1, phase: ["errand", "map"] }, lines: ["day one, on the errand"] }
    ];
    assert.deepEqual(linesFor("x", errand, sets, {}).lines, ["day one, on the errand", "day one", "any time"]);
});

test("someone with nothing to say has no lines, not a crash", () => {
    assert.deepEqual(linesFor("nobody", errand).lines, []);
});
