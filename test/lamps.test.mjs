// The light indoors: every tent has a lantern that lights it, faint by day and strong at night.
import assert from "node:assert/strict";
import test from "node:test";
import { ambientAt, lampsOf } from "../src/game/lamps.ts";
import { tentInterior, blueInterior } from "../src/places/index.ts";

test("every indoor place has a lantern, and its lamp hangs inside the room", () => {
    for (const map of [tentInterior, blueInterior]) {
        const lamps = lampsOf(map);
        assert.ok(lamps.length >= 1);
        for (const l of lamps) assert.ok(l.x > 0 && l.x < 128 && l.y > 0 && l.y < 96);
    }
});

test("the room is faint by day, strong at night and never too dark to see", () => {
    assert.ok(ambientAt(12) < 0.2, "faint at noon");
    assert.ok(ambientAt(19) >= 0.6, "strong at night");
    assert.ok(ambientAt(19) <= 0.75, "never black");
    assert.ok(ambientAt(17.5) > ambientAt(16) && ambientAt(19) > ambientAt(17.5), "it darkens through the evening");
    assert.ok(ambientAt(6) > ambientAt(12), "and is dim at first light");
});
