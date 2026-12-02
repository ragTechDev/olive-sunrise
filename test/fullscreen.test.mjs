import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fitWindow, TARGET_HEIGHT } from "../src/fit.ts";
import { creases, sketchSides, wobblyRect } from "../src/ui/sketch.ts";

const numbers = (d) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

test("the window is filled: a whole-number zoom and a view that fits inside it", () => {
    for (const [w, h] of [[1920, 1080], [1280, 720], [2560, 1440], [390, 844], [800, 600], [100, 50]]) {
        const { scale, view } = fitWindow({ width: w, height: h });
        assert.ok(Number.isInteger(scale) && scale >= 1);
        assert.ok(view.width * scale <= w && view.height * scale <= h);
        assert.ok(w - view.width * scale < scale && h - view.height * scale < scale, `${w}x${h}: under one zoomed pixel is left over`);
    }
});

test("the zoom keeps the picture about as tall to the eye on any screen", () => {
    assert.equal(fitWindow({ width: 1920, height: 1080 }).scale, 6);
    assert.equal(fitWindow({ width: 1280, height: 720 }).scale, 4);
    assert.ok(Math.abs(fitWindow({ width: 1920, height: 1080 }).view.height - TARGET_HEIGHT) < 20);
});

test("a wider window shows more of the street, not bars", () => {
    assert.ok(fitWindow({ width: 2000, height: 720 }).view.width > fitWindow({ width: 1000, height: 720 }).view.width);
});

test("the hand-drawn paths are repeatable, finite and stay near the box; another seed draws another line", () => {
    const w = 200, h = 60, slack = 12;
    for (const d of [wobblyRect(w, h, 1, 2, 28), sketchSides(w, h, 1, 2, 28, 6), ...creases(w, h, 1, 4)]) {
        const n = numbers(d);
        assert.ok(n.length >= 6 && n.every(Number.isFinite), d);
        for (let i = 0; i < n.length; i += 2) assert.ok(n[i] >= -slack && n[i] <= w + slack && n[i + 1] >= -slack && n[i + 1] <= h + slack, `${d} leaves the box`);
    }
    assert.equal(wobblyRect(w, h, 1, 2, 28), wobblyRect(w, h, 1, 2, 28));
    assert.notEqual(wobblyRect(w, h, 1, 2, 28), wobblyRect(w, h, 2, 2, 28));
    assert.notEqual(sketchSides(w, h, 1, 2, 28, 6), sketchSides(w, h, 3, 2, 28, 6));
    assert.equal(creases(w, h, 1, 5).length, 5);
});

test("the paper and the new theme colours come from the theme, with no colour in paper.css", () => {
    const css = readFileSync(new URL("../src/ui/paper.css", import.meta.url), "utf8");
    assert.ok(!/#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i.test(css));
    assert.match(css, /var\(--sketch\)/);
    assert.match(css, /var\(--paper\)/);
});
