// The opening, the shelter's give-out and the family's supper: the queue forms at 13:00, a bowl and a bag, the bag taken home, the table filled.
import assert from "node:assert/strict";
import test from "node:test";
import { createWorld } from "../src/world/index.ts";
import { AID } from "../src/places/index.ts";
import { advance, faceTile, goTo, outside, tap, talk, walk } from "./helpers.mjs";

const toCamp = (w) => outside(w);
const at = (w, id) => w.people().find((p) => p.id === id);
const chat = (w, id) => {
    for (let tries = 0; tries < 8 && !w.story.busy; tries += 1) {
        const p = at(w, id);
        faceTile(w, Math.round(p.x / 16), Math.round(p.y / 16), 1);
        tap(w, "a");
    }
    assert.equal(w.story.busy, true, `${id} answers`);
    for (let i = 0; i < 2000 && w.story.busy; i += 1) tap(w, "a");
    advance(w, 3);
};

test("the give-out opens at 13:00: Dalia stands at the table and neighbours queue out of their tents", () => {
    const w = createWorld();
    toCamp(w);
    assert.equal(w.story.aidOpen, false);
    w.story.clock.set(1, 13.2);
    advance(w, 4);
    assert.equal(w.story.aidOpen, true);
    const d = at(w, "dalia");
    assert.equal(Math.round(d.x / 16), AID.dalia.x);
    assert.equal(Math.round(d.y / 16), AID.dalia.y);
    for (const q of AID.queue) assert.ok(at(w, q.id), `${q.id} is out in the camp`);
    w.story.clock.set(1, 17.6);
    advance(w, 4);
    assert.equal(w.story.aidOpen, false, "closed at dusk");
});

test("a bowl on the spot (never to full) and a bag to carry; her mother fills the table and the supper follows", () => {
    const w = createWorld();
    toCamp(w);
    w.story.clock.set(1, 14);
    advance(w, 4);
    const before = w.story.stamina;
    chat(w, "dalia");
    advance(w, 200);
    for (let i = 0; i < 20 && w.story.busy; i += 1) talk(w);
    assert.ok(w.story.stamina > before, "the bowl fills the olives");
    assert.ok(w.story.stamina <= 8, "never completely full");
    assert.equal(w.story.items["food-bag"], 1, "and a bag for home");
    assert.equal(w.story.carrying, "bag");
    assert.ok(
        w.story.pages.some((p) => p.id === "A6"),
        "the Almanac note on rations"
    );
    assert.equal(w.story.tableFilled, false);
});

const home = (w) => {
    advance(w, 90);
    goTo(w, 6, 8);
    walk(w, "up", 24); // the door of the family tent
    for (let i = 0; i < 200 && (w.place() !== "tent" || w.transitioning()); i += 1) advance(w);
    assert.equal(w.place(), "tent");
};

test("she takes the bag home: her mother lays the table", () => {
    const w = createWorld();
    toCamp(w);
    w.story.clock.set(1, 14);
    advance(w, 4);
    chat(w, "dalia");
    advance(w, 200);
    for (let i = 0; i < 20 && w.story.busy; i += 1) talk(w);
    home(w);
    chat(w, "mother");
    assert.equal(w.story.items["food-bag"] ?? 0, 0, "the bag is handed over");
    assert.equal(w.story.tableFilled, true);
    advance(w, 3);
    assert.ok(
        w.map().objects.some((o) => o.id === "cooking_pot"),
        "a pot on the table"
    );
});

test("a missed give-out costs nothing: the day still ends in a supper and a new morning", () => {
    const w = createWorld();
    toCamp(w);
    w.story.clock.set(1, 19);
    advance(w, 2);
    talk(w); // the dusk thought
    home(w);
    goTo(w, 6, 3);
    walk(w, "right", 8); // facing her own mattress
    tap(w, "a"); // she lies down
    let supper = false;
    for (let i = 0; i < 1500 && w.story.clock.day === 1; i += 1) {
        advance(w);
        if (w.story.busy) {
            supper = true;
            if (w.story.dialogue.complete) talk(w);
        }
    }
    assert.equal(supper, true, "the family eats what the camp brought");
    assert.equal(w.story.clock.day, 2, "and then she sleeps");
});
