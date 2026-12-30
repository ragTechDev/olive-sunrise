import assert from "node:assert/strict";
import test from "node:test";
import { fit, SHORT_WINDOW } from "../src/fit.ts";

// The window fit (docs/systems/window-fit.md): the zoom and the view, in game pixels, for each window the game is played in.
const TILE = 16;
const DUO = {
    "outer, upright": { width: 466, height: 678 },
    "outer, sideways": { width: 678, height: 466 },
    "inner, upright": { width: 626, height: 890 },
    "inner, sideways": { width: 890, height: 626 }
};
// The proposed minimum (awaiting the design owner): tiles along the window's short side and its long side.
const MIN_SHORT = 6;
const MIN_LONG = 13;

const covers = (win, { scale, view }) => view.width * scale >= win.width && view.height * scale >= win.height;
const tiles = ({ view }) => [view.width / TILE, view.height / TILE];

test("each Duo screen, upright or sideways, is covered at a whole-number zoom and shows the minimum of tiles", () => {
    for (const [name, win] of Object.entries(DUO)) {
        const f = fit(win, true);
        assert.ok(Number.isInteger(f.scale) && f.scale >= 1, name);
        assert.ok(covers(win, f), `${name}: no bare strip of page`);
        const [across, down] = tiles(f);
        assert.ok(Math.min(across, down) >= MIN_SHORT && Math.max(across, down) >= MIN_LONG, `${name}: ${across} x ${down} tiles`);
    }
    assert.deepEqual(fit(DUO["outer, sideways"], true), { scale: 3, view: { width: 226, height: 156 } });
    assert.deepEqual(fit(DUO["inner, sideways"], true), { scale: 3, view: { width: 297, height: 209 } });
});

test("turning a Duo keeps the same zoom and about the same area of the map", () => {
    for (const screen of ["outer", "inner"]) {
        const up = fit(DUO[`${screen}, upright`], true);
        const side = fit(DUO[`${screen}, sideways`], true);
        assert.equal(side.scale, up.scale, screen);
        const ratio = (side.view.width * side.view.height) / (up.view.width * up.view.height);
        assert.ok(ratio > 0.9 && ratio < 1.1, `${screen}: ${ratio}`);
    }
});

test("a short phone held sideways keeps its doubled zoom and its view exactly", () => {
    assert.deepEqual(fit({ width: 844, height: 390 }, true), { scale: 4, view: { width: 211, height: 98 } });
    assert.deepEqual(fit({ width: 932, height: 430 }, true), { scale: 4, view: { width: 233, height: 108 } });
    assert.ok(430 < SHORT_WINDOW && SHORT_WINDOW <= 466, "short covers phones held sideways, not the Duo's outer screen turned");
    const [across, down] = tiles(fit({ width: 844, height: 390 }, true));
    assert.ok(down >= MIN_SHORT && across >= MIN_LONG);
});

test("a tall phone held upright keeps the desktop rule's zoom", () => {
    for (const win of [
        { width: 390, height: 844 },
        { width: 430, height: 932 }
    ]) {
        const f = fit(win, true);
        assert.deepEqual(f, fit(win, false), `${win.width}x${win.height}`);
        assert.ok(covers(win, f));
    }
    assert.deepEqual(fit({ width: 390, height: 844 }, true), { scale: 3, view: { width: 130, height: 282 } });
});

test("desktops are unchanged: the zoom follows the height alone", () => {
    const want = [
        [{ width: 1280, height: 720 }, 3],
        [{ width: 1440, height: 900 }, 4],
        [{ width: 1920, height: 1080 }, 4],
        [{ width: 2560, height: 1440 }, 6],
        [{ width: 3440, height: 1440 }, 6],
        [{ width: 1280, height: 400 }, 2]
    ];
    for (const [win, scale] of want) {
        const f = fit(win);
        assert.equal(f.scale, scale, `${win.width}x${win.height}`);
        assert.ok(covers(win, f));
    }
});
