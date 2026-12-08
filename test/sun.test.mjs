// The colour of the light over the street, by the hour: morning, midday, afternoon, evening and night read at a glance.
import assert from "node:assert/strict";
import test from "node:test";
import { skyTint } from "../src/render/sun.ts";

test("midday is plain light and every other hour has a colour", () => {
    assert.equal(skyTint(12).a, 0, "no tint at noon");
    for (const hour of [6, 8, 16, 17.5, 18.5, 19]) assert.ok(skyTint(hour).a > 0, `${hour} has a tint`);
});

test("dawn is warm, afternoon amber, evening violet and night blue", () => {
    const dawn = skyTint(6);
    assert.ok(dawn.r > dawn.b, "dawn is pink-gold");
    const afternoon = skyTint(17.5);
    assert.ok(afternoon.r > 200 && afternoon.b < 100, "late afternoon is orange");
    const evening = skyTint(18.5);
    assert.ok(evening.b > evening.g && evening.r > evening.g, "evening is violet");
    const night = skyTint(19);
    assert.ok(night.b > night.r, "night is blue");
});

test("it darkens through the evening, holds at night and never goes past one", () => {
    assert.ok(skyTint(18).a > skyTint(16).a);
    assert.ok(skyTint(19).a >= skyTint(18.5).a);
    assert.deepEqual(skyTint(23), skyTint(21), "after nine it stays night");
    assert.ok(skyTint(21).a > skyTint(19).a, "and it goes on darkening after sunset");
    assert.deepEqual(skyTint(3), skyTint(6), "before sunrise it is dawn");
    for (let h = 0; h <= 24; h += 0.25) {
        const { a } = skyTint(h);
        assert.ok(a >= 0 && a <= 1);
    }
});

test("the light moves in steps, so it changes like the shadows do", () => {
    for (let h = 6; h <= 19; h += 0.1) {
        const { a } = skyTint(h);
        assert.ok(Math.abs(a * 25 - Math.round(a * 25)) < 1e-9, `${h}: ${a}`);
    }
});
