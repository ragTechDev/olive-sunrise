// Stamina and fatigue are hidden and shown on her body (docs/systems/stamina.md): how it looks, how it builds, and what undoes it.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createContext } from "../src/story/context.ts";
import { bodyOf, faintOver, sleepOff, wakeFed, spend, stopsWork, tirednessOf, wearOf } from "../src/systems/stamina/rules.ts";
import { staminaStep } from "../src/systems/stamina/rules.ts";
import { BEAT_FRAMES, BEAT_FRAME_SECONDS, DRAINED_AT, FAINT_SECONDS, MAX_FATIGUE, MORNING_STAMINA } from "../src/systems/stamina/tuning.ts";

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

test("with nothing left she passes out, lies her time where she fell, and the scene carries her off", () => {
    const ctx = fresh();
    const { s } = ctx;
    const step = staminaStep(ctx);
    s.stamina = 0;
    s.fatigue = 0;
    assert.equal(stopsWork(s), "faint");
    assert.equal(bodyOf(s).fainted, true);
    assert.ok(s.fatigue > 0, "a pass-out wears her");
    assert.equal(stopsWork(s), "lying", "while she lies, work waits");
    assert.equal(faintOver(s), false);
    step.tick(FAINT_SECONDS + 0.1);
    assert.equal(faintOver(s), true, "she has lain her time");
    assert.equal(bodyOf(s).fainted, true, "she does not wake on the spot: she is carried off");
});

test("worn out over days, heavy work waits for sleep, and sleep takes only part of it off", () => {
    const { s } = fresh();
    s.stamina = 8;
    s.fatigue = DRAINED_AT;
    assert.equal(stopsWork(s), "worn-out");
    s.stamina = 1;
    sleepOff(s);
    assert.equal(s.stamina, 1, "sleep alone feeds nobody: her mother does that at wake-up");
    wakeFed(s);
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

test("while a tired animation plays she cannot be walked, and she faces front", async () => {
    const { createWorld } = await import("../src/world/index.ts");
    const { bodyLook } = await import("../src/render/body.ts");
    const { advance, outside } = await import("./helpers.mjs");
    const w = createWorld();
    outside(w);
    advance(w, 30);
    // Her strength drops to worn while she walks right: a saved game with less strength stands in for the work that spent it.
    const saved = JSON.parse(w.save());
    const at = (o) => (o && typeof o === "object" ? (o.stamina !== undefined ? o : Object.values(o).map(at).find(Boolean)) : undefined);
    const state = at(saved);
    assert.ok(state, "the save holds her strength");
    state.stamina = 6.5;
    assert.equal(w.load(JSON.stringify(saved)), true);
    advance(w, 5);
    state.stamina = 2;
    state.seen = { tiredness: "fine", wear: "none" };
    assert.equal(w.load(JSON.stringify(saved)), true);
    w.game.input.press("right");
    advance(w);
    assert.ok(w.story.body.beat, "the animation has begun");
    let x = w.hero.x;
    let still = 0;
    for (let i = 0; i < 60 && w.story.body.beat; i += 1) {
        advance(w);
        if (w.hero.x === x) still += 1;
        x = w.hero.x;
    }
    w.game.input.release("right");
    assert.ok(still > 20, "she stood still while the animation played, though the key was held");
    assert.equal(bodyLook(w.story.body, false).facing, "down", "front");
});

test("a state reached while something else is going on waits for it, then is acted out, and ends with a few words", async () => {
    const { AFTER } = await import("../src/systems/stamina/text.ts");
    const ctx = fresh();
    const { s } = ctx;
    const step = staminaStep(ctx);
    s.stamina = 6;
    step.tick(0.1);
    step.free(false); // a find is flying to her hands, or a scene is changing
    s.stamina = 5;
    for (let t = 0; t < 5; t += 0.1) step.tick(0.1);
    assert.equal(s.beat, undefined, "it waits for what her action brought");
    step.free(true);
    step.tick(0.1);
    assert.equal(s.beat?.kind, "tired", "then it is acted out");
    assert.equal(ctx.dialogue.active, false, "no words while she acts");
    for (let t = 0; t < BEAT_FRAMES.tired * BEAT_FRAME_SECONDS + 0.5; t += 0.1) step.tick(0.1);
    assert.equal(s.beat, undefined);
    assert.equal(ctx.dialogue.active, true, "when it ends she says a few words");
    assert.equal(ctx.dialogue.line.text, AFTER.tired[0].text);
    assert.equal(ctx.dialogue.line.speaker, "nour");
});

test("each tired state has words for when its acting ends", async () => {
    const { AFTER } = await import("../src/systems/stamina/text.ts");
    for (const kind of Object.keys(BEAT_FRAMES)) assert.ok(AFTER[kind]?.[0]?.text, kind);
});

test("passing out in the yard: she is carried to the cot in the medical tent and the day is gone, with everything kept", async () => {
    const { createWorld } = await import("../src/world/index.ts");
    const { advance, faceTile, findHome, reachYard, play, settle, tap } = await import("./helpers.mjs");
    const { HER_PILES } = await import("../src/places/index.ts");
    const { WAKE } = await import("../src/systems/stamina/text.ts");
    const w = createWorld();
    reachYard(w);
    findHome(w);
    // She has nothing left, and the day is young.
    const saved = JSON.parse(w.save());
    const at = (o) => (o && typeof o === "object" ? (o.stamina !== undefined ? o : Object.values(o).map(at).find(Boolean)) : undefined);
    const state = at(saved);
    state.stamina = 0;
    state.seen = { tiredness: "spent", wear: "none" };
    assert.equal(w.load(JSON.stringify(saved)), true);
    const day = w.story.clock.day;
    const cleared = w.story.cleared;
    const [x, y] = HER_PILES[0];
    faceTile(w, x, y, 2);
    tap(w, "a");
    assert.equal(w.story.body.fainted, true, "she goes down at the pile");
    assert.equal(w.place(), "house", "and lies where she fell");
    for (let i = 0; i < 60 * 12 && w.place() === "house"; i += 1) advance(w);
    settle(w);
    assert.equal(w.place(), "medical", "carried to the medical tent");
    assert.equal(w.story.body.fainted, false);
    assert.equal(w.story.clock.day, day + 1, "the day is gone");
    assert.ok(w.story.stamina >= 8, "a night's rest");
    assert.equal(w.story.cleared, cleared, "her work is kept");
    assert.equal(w.story.busy, true, "she says where she is");
    assert.equal(w.story.dialogue.line.text, WAKE[1].text, "after the mark, Hiba says where she is");
    play(w);
    assert.equal(w.story.busy, false);
    // She is free to walk: the cot does not trap her.
    const from = [w.hero.x, w.hero.y];
    w.game.input.press("left");
    advance(w, 20);
    w.game.input.release("left");
    assert.notDeepEqual([w.hero.x, w.hero.y], from, "she can walk");
});

test("the medical tent has a door in the camp, a doctor and two nurses inside, and room to walk", async () => {
    const { createWorld } = await import("../src/world/index.ts");
    const { goTo, outside, settle, walk, advance } = await import("./helpers.mjs");
    const w = createWorld();
    outside(w);
    goTo(w, 21, 30);
    walk(w, "up", 40);
    advance(w, 5);
    settle(w);
    assert.equal(w.place(), "medical", "in at the white tent's door");
    const who = w
        .people()
        .map((p) => p.id)
        .sort();
    assert.deepEqual(who, ["hiba", "idris", "zeina"]);
    for (const p of w.people()) assert.ok(p.x > 0 && p.y > 0);
    walk(w, "down", 60);
    advance(w, 5);
    settle(w);
    assert.equal(w.place(), "camp", "and out again through the gap");
});
