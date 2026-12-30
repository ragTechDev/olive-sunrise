import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fitWindow, TARGET_HEIGHT } from "@ragtechdev/pixel-engine";
import { creases, sketchSides, wobblyRect } from "../src/ui/sketch.ts";

const numbers = (d) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

test("the window is filled: a whole-number zoom and a view that fits inside it", () => {
    for (const [w, h] of [
        [1920, 1080],
        [1280, 720],
        [2560, 1440],
        [390, 844],
        [466, 678],
        [678, 466],
        [626, 890],
        [890, 626],
        [800, 600],
        [100, 50]
    ]) {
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
    const w = 200,
        h = 60,
        slack = 12;
    for (const d of [wobblyRect(w, h, 1, 2, 28), sketchSides(w, h, 1, 2, 28, 6), ...creases(w, h, 1, 4)]) {
        const n = numbers(d);
        assert.ok(n.length >= 6 && n.every(Number.isFinite), d);
        for (let i = 0; i < n.length; i += 2)
            assert.ok(n[i] >= -slack && n[i] <= w + slack && n[i + 1] >= -slack && n[i + 1] <= h + slack, `${d} leaves the box`);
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
    assert.ok(
        boxSprigs(240, 80, 4, 7).length > boxSprigs(240, 30, 4, 7).length || boxSprigs(240, 80, 4, 7).length === 3,
        "a tall box gets a sprig down its side"
    );
    assert.match(leafPath(10, 3), /^M0 0 Q/);
});

test("the HUD is translucent paper with olives, not a dark panel", () => {
    const css = readFileSync(new URL("../src/ui/paper.css", import.meta.url), "utf8");
    assert.match(css, /paper--clear[^}]*fill-opacity: 0\.\d+/);
});

test("the dialogue box's olives are thick in one corner, a thin wisp in the opposite one and absent elsewhere", async () => {
    const { cornerSprigs } = await import("../src/ui/olives.ts");
    const w = 300,
        h = 80;
    const quadrant = (l) => (l.x < w / 2 ? 0 : 1) + (l.y < h / 2 ? 0 : 2);
    const heavyCorners = new Set();
    for (let seed = 1; seed <= 12; seed += 1) {
        const sprigs = cornerSprigs(w, h, 4, seed);
        assert.deepEqual(sprigs, cornerSprigs(w, h, 4, seed));
        const leaves = [0, 0, 0, 0];
        const olives = [0, 0, 0, 0];
        for (const s of sprigs) {
            assert.ok(numbers(s.twig).every(Number.isFinite));
            for (const l of s.leaves) leaves[quadrant(l)] += 1;
            for (const o of s.olives) olives[quadrant({ x: o.x, y: o.y })] += 1;
            assert.ok(
                s.leaves.every((l) => l.x < 100 || l.x > 200),
                "nothing grows mid-side"
            );
        }
        const order = [0, 1, 2, 3].sort((a, b) => leaves[b] - leaves[a]);
        const [thick, thin, ...bare] = order;
        heavyCorners.add(thick);
        assert.equal(thick + thin, 3, "the wisp is in the opposite corner");
        assert.ok(leaves[thick] >= 3 * leaves[thin] && leaves[thin] >= 2, `thick ${leaves[thick]} against thin ${leaves[thin]}`);
        assert.ok(olives[thick] >= 3 && olives[thin] >= 1 && olives[thick] > olives[thin]);
        assert.ok(
            bare.every((q) => leaves[q] === 0),
            "the other two corners are bare"
        );
    }
    assert.ok(heavyCorners.size >= 2, "the thick corner is not always the same one");
    assert.match(readFileSync(new URL("../src/ui/DialogueBox.ts", import.meta.url), "utf8"), /olives: "corners"/);
});

test("a short phone held sideways zooms in twice as far as the desktop rule", async () => {
    const { fit } = await import("../src/fit.ts");
    const win = { width: 852, height: 393 };
    const desk = fit(win, false);
    const phone = fit(win, true);
    assert.equal(phone.scale, desk.scale * 2);
    assert.ok(phone.view.width * phone.scale >= win.width && phone.view.height * phone.scale >= win.height);
});

test("the touch buttons are sized in screen pixels, not by the game zoom, the same held either way", () => {
    const css = readFileSync(new URL("../src/ui/TouchPad.css", import.meta.url), "utf8");
    const block = css.slice(css.indexOf("@media (pointer: coarse) {\n  .touch-pad__buttons { width"));
    assert.match(block, /\.touch-pad__mid\s*\{\s*width:\s*\d+px/);
});
