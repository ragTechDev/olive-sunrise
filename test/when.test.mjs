// One matcher serves what people say and where they are: keys left out mean any value, the more specific is heard first, a priority overrides that,
// and story-state flags ask what is the case just now.
import assert from "node:assert/strict";
import test from "node:test";
import { ANYDAY, MOMENTS, PEOPLE, planAt, routine } from "../src/npcs/index.ts";
import { FLAGS, flagsOf } from "../src/story/flags.ts";
import { linesFor } from "../src/story/dialogue.ts";
import { matches, specificity } from "../src/story/when.ts";

const at = (flags = []) => ({ chapter: 1, phase: "map", hour: 10, flags: new Set(flags) });

test("a flag must hold, and one written with ! must not", () => {
    assert.equal(matches("x", { state: ["aid-open"] }, at(["aid-open"])), true);
    assert.equal(matches("x", { state: ["aid-open"] }, at()), false);
    assert.equal(matches("x", { state: ["!aid-open"] }, at()), true);
    assert.equal(matches("x", { state: ["!aid-open"] }, at(["aid-open"])), false);
    assert.equal(matches("x", {}, at()), true);
    assert.equal(matches("x", undefined, at()), true);
});

test("the same `when` works for lines and for schedules", () => {
    const sets = [
        { who: "p", when: { state: ["aid-open"] }, lines: ["open"] },
        { who: "p", lines: ["any"] }
    ];
    assert.deepEqual(linesFor("p", at(["aid-open"]), sets, {}).lines, ["open", "any"]);
    assert.deepEqual(linesFor("p", at(), sets, {}).lines, ["any"]);
    const s = routine({}, [{ when: { state: ["aid-open"] }, plan: { indoors: false } }]);
    assert.equal(planAt(s, at(["aid-open"]), "p").indoors, false);
    assert.equal(planAt(s, at(), "p").indoors, undefined);
});

test("a priority puts a set first whatever its `when` asks for; equal ones go by specificity, then by order written", () => {
    const sets = [
        { who: "p", lines: ["plain"] },
        { who: "p", when: { phase: "map", hours: [8, 12] }, lines: ["specific"] },
        { who: "p", priority: 1, lines: ["urgent"] },
        { who: "p", when: { phase: "map" }, lines: ["less specific"] }
    ];
    assert.deepEqual(linesFor("p", at(), sets, {}).lines, ["urgent", "specific", "less specific", "plain"]);
    assert.ok(specificity({ phase: "map", hours: [8, 12] }) > specificity({ phase: "map" }));
});

test("every flag a `when` names exists", () => {
    const names = new Set(FLAGS);
    const used = [...MOMENTS.map((s) => s.when), ...PEOPLE.flatMap((p) => [...p.schedule.rules.map((r) => r.when)])];
    for (const w of used) for (const f of w?.state ?? []) assert.ok(names.has(f.replace(/^!/, "")), `unknown flag ${f}`);
    assert.ok(Object.keys(ANYDAY).length > 0);
});

test("flags are worked out from what the story remembers", () => {
    const flags = flagsOf({ aidOpen: true, tableFilled: false, fatherIn: true, newspaperWith: "mother", copying: "work" });
    assert.deepEqual([...flags].sort(), ["aid-open", "copying-work", "father-in", "newspaper-with-mother"]);
    assert.equal(flagsOf({ aidOpen: false, tableFilled: false, fatherIn: false, newspaperWith: undefined, copying: undefined }).size, 0);
});

test("the give-out, Mother's newspaper and Huda's copying are schedule rules, not code", () => {
    const person = (id) => PEOPLE.find((p) => p.id === id);
    const plan = (id, flags) => planAt(person(id).schedule, at(flags), id);
    // While the give-out is open Dalia is behind the table, and each of the queue is out of their tent, standing in line.
    assert.equal(plan("dalia", ["aid-open"]).at.facing, "right");
    assert.equal(plan("dalia", []).at, undefined);
    for (const id of ["adam", "bilal", "aya", "basel"]) {
        assert.equal(plan(id, []).indoors, true);
        assert.equal(plan(id, ["aid-open"]).indoors, false);
        assert.equal(plan(id, ["aid-open"]).at.facing, "left");
    }
    assert.equal(plan("mother", ["newspaper-with-mother"]).pose.armPose, "reach");
    assert.equal(plan("mother", []).pose, undefined);
    assert.equal(plan("huda", ["copying-work"]).pose.armPose, "work");
});
