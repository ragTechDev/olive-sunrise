// The opening, what the rubble gives and what neighbours give for it: scrap, a bag, flatbread from Maryam, coins from Mazen. Plays the real world.
import assert from "node:assert/strict";
import test from "node:test";
import { createWorld } from "../src/game/index.ts";
import { createContext } from "../src/story/context.ts";
import { ruinStep } from "../src/story/ch1/opening/ruin.ts";
import { bagView } from "../src/ui/view.ts";
import { advance, clearOne, play, faceTile, goTo, reachYard, findHome, settle, tap, talk, toStation } from "./helpers.mjs";

/** Reads a talk to its end, choosing `picks[n]` at the nth choice. */
const talkPicking = (w, picks) => {
    let n = 0;
    for (let i = 0; i < 2000 && w.story.busy; i += 1) {
        const d = w.story.dialogue;
        if (d.complete && d.line?.choices) {
            for (let k = 0; k < (picks[n] ?? 0); k += 1) tap(w, "down");
            n += 1;
        }
        tap(w, "a");
    }
    advance(w, 3);
};
const speakPicking = (w, id, picks) => {
    // Neighbours stroll, so face them again if one has moved on by the time she gets there, and hear out anyone else who answers instead.
    const name = id[0].toUpperCase() + id.slice(1);
    for (let tries = 0; tries < 12; tries += 1) {
        const p = w.people().find((q) => q.id === id);
        faceTile(w, Math.round(p.x / 16), Math.round(p.y / 16), 1);
        tap(w, "a");
        if (!w.story.busy) continue;
        if (w.story.dialogue.line?.speaker === name) return talkPicking(w, picks);
        talk(w);
    }
    assert.fail(`${id} answers`);
};
const backToCamp = (w) => {
    tap(w, "start");
    w.story.markCamp();
    advance(w, 3);
    settle(w);
    assert.equal(w.place(), "camp");
};
/** In the yard with `n` piles cleared (the book and Salma's keyboard are read through). */
const clearing = (w, n) => {
    reachYard(w);
    findHome(w);
    for (let i = 0; i < n; i += 1) {
        clearOne(w);
        play(w);
        tap(w, "b");
    }
};

test("each piece of rubble costs an olive and the bag fills with scrap, with the pile's own drop", () => {
    const w = createWorld();
    reachYard(w);
    findHome(w);
    assert.equal(w.story.stamina, 6.5);
    assert.equal(bagView(w.story).visible, false, "nothing to carry yet");
    clearOne(w);
    assert.equal(w.story.stamina, 5.5);
    play(w);
    assert.equal(w.story.items["tin-scrap"], 1, "every pile gives something: the first, a flattened tin");
    assert.deepEqual(w.story.held, ["tin-scrap"], "in her hands, not yet in her pockets");
    tap(w, "b");
    clearOne(w);
    play(w);
    assert.equal(w.story.stamina, 4.5);
    assert.equal(w.story.items["copper-scrap"], 1);
    assert.deepEqual(w.story.held, ["copper-scrap"]);
    tap(w, "b");
    const bag = bagView(w.story);
    assert.equal(bag.visible, true);
    assert.match(bag.summary, /1 copper scrap/);
});

test("with no olives left she rests, and the pile waits for her", () => {
    const ctx = createContext(() => false);
    ctx.s.phase = "clearing";
    ctx.s.stamina = 3;
    const ruin = ruinStep(ctx);
    assert.equal(ruin.tired(), false, "olives left: she works");
    ctx.s.stamina = 0;
    assert.equal(ruin.tired(), true, "none left: she rests");
    assert.equal(ctx.emote(), "sleepy", "a mark over her head");
    assert.equal(ctx.s.cleared, 0, "nothing was cleared");
});

test("Maryam swaps two pieces of scrap for a flatbread: she can eat it there, and the olives fill", () => {
    const w = createWorld();
    clearing(w, 3);
    backToCamp(w);
    const before = w.story.stamina;
    speakPicking(w, "maryam", [0, 0]); // swap, then eat
    advance(w, 200); // she chews: the olives rise, then Maryam answers
    if (w.story.busy) talk(w);
    assert.equal(w.story.items["copper-scrap"] ?? 0, 0);
    assert.equal(w.story.items["tin-scrap"] ?? 0, 0);
    assert.ok(w.story.stamina > before, "the bread fills the olives");
    assert.equal(w.story.items.bread ?? 0, 0, "it was eaten");
    assert.ok(
        w.story.relationships.some((r) => r.id === "maryam" && r.points > 0),
        "she trusts her a little more"
    );
});

test("or Nour keeps the flatbread in the bag to take home; and 'not now' costs nothing", () => {
    const w = createWorld();
    clearing(w, 3);
    backToCamp(w);
    speakPicking(w, "maryam", [1]); // not now
    assert.equal(w.story.items["copper-scrap"], 1);
    assert.equal(w.story.items.bread ?? 0, 0);
    speakPicking(w, "maryam", [0, 1]); // swap, keep
    assert.equal(w.story.items.bread, 1);
    assert.deepEqual(w.story.held, ["bread"], "in her hands until she keeps it");
    tap(w, "b");
    assert.equal(bagView(w.story).things.find((t) => t.id === "bread")?.count, 1);
});

test("Mazen buys copper for two coins, paid on the phone in her hand", () => {
    const w = createWorld();
    clearing(w, 2); // the second pile gives copper
    backToCamp(w);
    assert.equal(w.story.coins, 0);
    toStation(w);
    speakPicking(w, "mazen", [0]);
    assert.equal(w.story.coins, 2);
    assert.equal(w.story.items["copper-scrap"], 0);
});

test("a sale and a chat are enough for Mazen's heart event, from the afternoon", () => {
    const w = createWorld();
    clearing(w, 2);
    backToCamp(w);
    toStation(w);
    speakPicking(w, "mazen", [0]); // chat and sale
    w.story.clock.set(1, 16.5);
    advance(w, 2);
    speakPicking(w, "mazen", [1]);
    assert.deepEqual(w.story.skills, ["read-battery"]);
});

test("Mazen pays only on the phone: with it left charging on his shelf, nothing is sold and nothing is lost", () => {
    const w = createWorld();
    clearing(w, 2);
    backToCamp(w);
    toStation(w);
    faceTile(w, 11, 18, 2);
    tap(w, "a"); // leave the phone on the station
    talk(w);
    assert.equal(w.story.phoneState, "station");
    speakPicking(w, "mazen", []);
    assert.equal(w.story.coins, 0);
    assert.equal(w.story.items["copper-scrap"], 1, "the copper is still hers");
});
