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

test("olive sprigs are repeatable, stay on the box's border, and have leaves and olives", async () => {
    const { boxSprigs, leafPath } = await import("../src/ui/olives.ts");
    const a = boxSprigs(240, 60, 4, 7);
    assert.deepEqual(a, boxSprigs(240, 60, 4, 7));
    assert.notDeepEqual(a, boxSprigs(240, 60, 4, 8));
    assert.ok(a.length >= 2);
    assert.ok(a.reduce((n, s) => n + s.olives.length, 0) >= 2, "olives");
    for (const s of a) {
        assert.ok(s.leaves.length >= 3);
        for (const l of s.leaves) assert.ok(l.x >= -6 && l.x <= 246 && l.y >= -6 && l.y <= 66, "a leaf grows from the border");
        for (const o of s.olives) assert.ok(o.x > 0 && o.x < 240 && o.y > 0 && o.y < 60, "an olive hangs inside the paper");
    }
    assert.ok(boxSprigs(240, 80, 4, 7).length > boxSprigs(240, 30, 4, 7).length || boxSprigs(240, 80, 4, 7).length === 3, "a tall box gets a sprig down its side");
    assert.match(leafPath(10, 3), /^M0 0 Q/);
});

test("the HUD is translucent paper with olives, not a dark panel", () => {
    const css = readFileSync(new URL("../src/ui/paper.css", import.meta.url), "utf8");
    assert.match(css, /paper--clear[^}]*fill-opacity: 0\.\d+/);
    for (const name of ["QuestLine", "PartsTracker"]) assert.match(readFileSync(new URL(`../src/ui/${name}.ts`, import.meta.url), "utf8"), /translucent: true, olives: true/);
    for (const name of ["QuestLine", "PartsTracker", "ControlsHint"]) assert.match(readFileSync(new URL(`../src/ui/${name}.css`, import.meta.url), "utf8"), /width: max-content/, `${name} is as wide as its words`);
});

test("the dialogue box has olives gathered at its four corners", async () => {
    const { cornerSprigs } = await import("../src/ui/olives.ts");
    const sprigs = cornerSprigs(300, 80, 4, 3);
    assert.deepEqual(sprigs, cornerSprigs(300, 80, 4, 3));
    assert.equal(sprigs.length, 8);
    const starts = sprigs.map((s) => numbers(s.twig).slice(0, 2));
    for (const [cx, cy] of [[0, 0], [300, 0], [0, 80], [300, 80]]) assert.ok(starts.some(([x, y]) => Math.abs(x - cx) <= 9 && Math.abs(y - cy) <= 9), `a sprig at (${cx}, ${cy})`);
    assert.ok(sprigs.every((s) => numbers(s.twig).every(Number.isFinite) && s.leaves.length >= 2));
    assert.ok(sprigs.every((s) => s.leaves.every((l) => l.x < 90 || l.x > 210)), "nothing grows mid-side");
    assert.match(readFileSync(new URL("../src/ui/DialogueBox.ts", import.meta.url), "utf8"), /olives: "corners"/);
});
