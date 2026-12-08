// Schedules say where people are through the day (src/npcs/<id>/schedule.ts); the rules laid over the default are picked by the moment.
import assert from "node:assert/strict";
import { existsSync, readdirSync } from "node:fs";
import test from "node:test";
import { ANYDAY, EVENING_FROM, MOMENTS, PEOPLE, homeFrom, planAt, routine } from "../src/npcs/index.ts";

const roam = { x: 1, y: 2, width: 3, height: 4 };

test("with no rule that matches, a person is where their default says", () => {
    const s = routine({ roam, indoors: true });
    assert.deepEqual(planAt(s, { hour: 9, phase: "errand" }), { roam, indoors: true });
});

test("in the evening they go home, keeping what the default says (a child indoors stays indoors until the give-out)", () => {
    const s = routine({ roam, indoors: true });
    const plan = planAt(s, { hour: EVENING_FROM + 1, phase: "map" });
    assert.equal(plan.home, true);
    assert.equal(plan.indoors, true);
    assert.deepEqual(plan.roam, roam);
});

test("nobody goes home before the story has begun", () => {
    assert.equal(planAt(routine(), { hour: 20, phase: "tent" }).home, undefined);
});

test("the most specific rule is laid over the others, whatever order they are written in", () => {
    const hours = [10, 12];
    const s = routine({}, [
        { when: { hours, phase: "map" }, plan: { roam } },
        { when: { hours }, plan: { roam: { x: 0, y: 0, width: 1, height: 1 } } }
    ]);
    assert.deepEqual(planAt(s, { hour: 11, phase: "map" }).roam, roam);
    assert.deepEqual(planAt(s, { hour: 11, phase: "walk" }).roam, { x: 0, y: 0, width: 1, height: 1 });
});

test("the hour a person goes home is read from their schedule, and never for someone who does not", () => {
    assert.equal(homeFrom(routine()), EVENING_FROM);
    assert.equal(homeFrom({ default: {}, rules: [] }), Infinity);
});

test("everyone has a schedule, a profile and a folder of their own, and their words are beside it", () => {
    for (const p of PEOPLE) {
        assert.ok(p.schedule, `${p.id} has no schedule`);
        assert.ok(p.schedule.default, `${p.id} has no default plan`);
    }
    const folders = readdirSync(new URL("../src/npcs", import.meta.url).pathname).filter((n) => !n.includes("."));
    for (const f of folders) assert.ok(existsSync(new URL(`../src/npcs/${f}/profile.ts`, import.meta.url)), `${f} has no profile.ts`);
    // Everyone who can be talked to has their words and their schedule in the same folder (Salma is only a look).
    for (const f of folders.filter((n) => n !== "salma"))
        for (const file of ["dialogue/anyday.ts", "dialogue/moments.ts", "schedule.ts"])
            assert.ok(existsSync(new URL(`../src/npcs/${f}/${file}`, import.meta.url)), `${f} has no ${file}`);
    const ids = new Set(PEOPLE.map((p) => p.id));
    for (const id of Object.keys(ANYDAY)) assert.ok(ids.has(id), `${id} says things but is not in PEOPLE`);
    for (const set of MOMENTS) assert.ok(ids.has(set.who), `${set.who} has a moment but is not in PEOPLE`);
});
