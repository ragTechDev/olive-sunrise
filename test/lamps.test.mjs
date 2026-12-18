// The light indoors: every tent has a lantern that lights it, faint by day and strong at night.
import assert from "node:assert/strict";
import test from "node:test";
import { ambientAt, flameLevel, flickered, lampsOf } from "../src/render/lamps.ts";
import { tentInterior, blueInterior, schoolInterior, medicalInterior } from "../src/places/index.ts";

test("every indoor place has a lantern, and its lamp hangs inside the room", () => {
    for (const map of [tentInterior, blueInterior, schoolInterior, medicalInterior]) {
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

test("the flame of a lantern wanders about its wick and bobs, and burns brighter and dimmer, but never goes far from where it hangs", () => {
    const [lamp] = lampsOf(tentInterior);
    const seen = { x: new Set(), y: new Set(), height: new Set(), level: new Set() };
    for (let i = 0; i < 600; i += 1) {
        const t = i / 20;
        const f = flickered(lamp, t);
        assert.ok(Math.abs(f.x - lamp.x) < 2.5 && Math.abs(f.y - lamp.y) < 1.8, "it stays by its wick");
        assert.ok(Math.abs(f.height - lamp.height) < 3.5);
        const level = flameLevel(lamp, t);
        assert.ok(level > 0.88 && level < 1.12, `brightness ${level}`);
        seen.x.add(f.x.toFixed(1));
        seen.y.add(f.y.toFixed(1));
        seen.height.add(f.height.toFixed(1));
        seen.level.add(level.toFixed(2));
    }
    for (const [name, values] of Object.entries(seen)) assert.ok(values.size >= 3, `${name} keeps changing`);
    // It moves in whole pixels, a few times a second, like frames of a sprite, and holds still between them.
    const at = (t) => flickered(lamp, t);
    assert.ok(Number.isInteger(at(1.3).x) && Number.isInteger(at(1.3).y), "whole pixels");
    assert.deepEqual(at(2.01), at(2.1), "still within one frame");
    let jumps = 0;
    for (let i = 1; i < 400; i += 1) if (at(i / 20).x !== at((i - 1) / 20).x) jumps += 1;
    assert.ok(jumps > 5 && jumps < 200, `it jumps now and then (${jumps})`);
});
