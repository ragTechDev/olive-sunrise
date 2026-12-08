// The touch button for A shows only when there is something in front of Nour to act on.
import assert from "node:assert/strict";
import test from "node:test";
import { createWorld } from "../src/world/index.ts";
import { advance, faceTile, outside, reachYard } from "./helpers.mjs";

test("A has something to do facing a pile of rubble", () => {
    const w = createWorld();
    reachYard(w);
    advance(w, 5);
    const pile = w.map().objects.find((o) => o.id === "rock_pile");
    faceTile(w, pile.x, pile.y, 2);
    advance(w, 2);
    assert.equal(w.canAct(), true, "a pile is in front of her");
    const at = w.actAt();
    assert.ok(at && at.x > 0 && at.x < 1 && at.y > 0 && at.y < 1, "and it is on the picture");
});

test("it is off while the words are up", () => {
    const w = createWorld();
    outside(w);
    advance(w, 2);
    w.story.speak("huda", "Hello.");
    advance(w, 2);
    assert.equal(w.canAct(), false);
});
