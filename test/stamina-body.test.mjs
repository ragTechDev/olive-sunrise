// Stamina and fatigue are hidden and shown on her body (docs/systems/stamina.md): how it looks, how it builds, and what undoes it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createContext } from "../src/story/context.ts";
import { bodyOf, sleepOff, spend, stopsWork, tirednessOf, wearOf } from "../src/systems/stamina/rules.ts";
import { staminaStep } from "../src/systems/stamina/rules.ts";
import {
    BEAT_FRAMES,
    BEAT_FRAME_SECONDS,
    DRAINED_AT,
    FAINT_SECONDS,
    MAX_FATIGUE,
    MORNING_STAMINA,
    WAKE_STAMINA
} from "../src/systems/stamina/tuning.ts";

const fresh = () => createContext(() => false);

test("her body shows how spent she is, from fine to sitting down", () => {
    assert.deepEqual([10, 6.5, 5, 3, 1, 0].map(tirednessOf), ["fine", "fine", "tired", "worn", "spent", "spent"]);
    assert.deepEqual([0, 2, 3, 5, 6, 10].map(wearOf), ["none", "none", "weary", "weary", "drained", "drained"]);
});

test("heavy work spends strength, and wears her once she is spent", () => {
    const { s } = fresh();
    s.stamina = 4;
    s.fatigue = 0;
    spend(s, 1);
    assert.equal(s.fatigue, 0, "not yet spent: no wear");
    spend(s, 1);
    spend(s, 1);
    assert.equal(s.stamina, 1);
    assert.equal(s.fatigue, 1, "spent: it begins to wear her");
    spend(s, 5);
    assert.equal(s.stamina, 0, "never below nothing");
    assert.ok(s.fatigue <= MAX_FATIGUE);
});

test("with nothing left she passes out, wakes on the spot, and loses nothing", () => {
    const ctx = fresh();
    const { s } = ctx;
    const step = staminaStep(ctx);
    s.stamina = 0;
    s.fatigue = 0;
    assert.equal(stopsWork(s), "faint");
    assert.equal(bodyOf(s).fainted, true);
    assert.ok(s.fatigue > 0, "a pass-out wears her");
    assert.equal(stopsWork(s), "lying", "while she lies, work waits");
    step.tick(FAINT_SECONDS + 0.1);
    assert.equal(bodyOf(s).fainted, false, "she wakes");
    assert.equal(s.stamina, WAKE_STAMINA, "a little strength back");
    assert.equal(stopsWork(s), undefined, "and she can work again, or eat");
});

test("worn out over days, heavy work waits for sleep, and sleep takes only part of it off", () => {
    const { s } = fresh();
    s.stamina = 8;
    s.fatigue = DRAINED_AT;
    assert.equal(stopsWork(s), "worn-out");
    s.stamina = 1;
    sleepOff(s);
    assert.equal(s.stamina, MORNING_STAMINA, "strength comes back, never to full");
    assert.ok(s.fatigue > 0 && s.fatigue < DRAINED_AT, "some of it stays: a few hard days in a row catch up");
    assert.equal(stopsWork(s), undefined);
    s.fatigue = 10;
    sleepOff(s);
    assert.equal(stopsWork(s), "worn-out", "a night is not always enough");
});

test("a state is acted out once, when it is reached, and not again", () => {
    const ctx = fresh();
    const { s } = ctx;
    const step = staminaStep(ctx);
    s.stamina = 6.5;
    s.fatigue = 0;
    step.tick(0.1);
    assert.equal(s.beat, undefined, "fine: nothing to show");
    s.stamina = 5; // the threshold
    step.tick(0.1);
    assert.equal(s.beat?.kind, "tired", "reached: she wipes her brow");
    const seconds = BEAT_FRAMES.tired * BEAT_FRAME_SECONDS;
    for (let t = 0; t < seconds + 1; t += 0.1) step.tick(0.1);
    assert.equal(s.beat, undefined, "and it is over");
    for (let t = 0; t < 20; t += 0.1) step.tick(0.1);
    assert.equal(s.beat, undefined, "it does not come round again on a timer");
    s.stamina = 3;
    step.tick(0.1);
    assert.equal(s.beat?.kind, "worn", "the next step is its own");
    s.stamina = 6.5; // she eats
    for (let t = 0; t < 10; t += 0.1) step.tick(0.1);
    s.stamina = 5;
    step.tick(0.1);
    assert.equal(s.beat?.kind, "tired", "after food it can happen again, once");
});

test("a state reached while she walks waits until she stands still, and getting better shows nothing", () => {
    const ctx = fresh();
    const { s } = ctx;
    const step = staminaStep(ctx);
    s.stamina = 6;
    step.tick(0.1);
    step.stand(false);
    s.stamina = 5;
    step.tick(0.1);
    for (let t = 0; t < 5; t += 0.1) step.tick(0.1);
    assert.equal(s.beat?.time, 0, "walking, the acting has not begun");
    step.stand(true);
    step.tick(1);
    assert.ok(s.beat.time > 0.9, "standing, it plays");
    s.beat = undefined;
    s.stamina = 8;
    step.tick(0.1);
    assert.equal(s.beat, undefined, "eating is not acted out");
});

test("worn out over days is acted out once too, and passing out is not a second show", () => {
    const ctx = fresh();
    const { s } = ctx;
    const step = staminaStep(ctx);
    s.stamina = 8;
    step.tick(0.1);
    s.fatigue = 3;
    step.tick(0.1);
    assert.equal(s.beat?.kind, "weary");
    s.beat = undefined;
    s.fatigue = DRAINED_AT;
    step.tick(0.1);
    assert.equal(s.beat?.kind, "drained");
    s.beat = undefined;
    s.fatigue = 0;
    s.stamina = 0;
    step.tick(0.1);
    s.beat = undefined;
    assert.equal(stopsWork(s), "faint");
    step.tick(0.1);
    assert.equal(s.beat, undefined, "she is on the ground: the fall is its own picture");
});

test("the frames of each state match the kit's sequences", async () => {
    const { SEQUENCE } = await import("../src/render/body.ts");
    for (const [kind, frames] of Object.entries(SEQUENCE)) assert.equal(frames.length, BEAT_FRAMES[kind], kind);
});
