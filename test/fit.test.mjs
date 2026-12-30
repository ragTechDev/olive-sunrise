import assert from "node:assert/strict";
import test from "node:test";
import { fit, SHORT_SCREEN } from "../src/fit.ts";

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

// A touch screen's size, the same whichever way it is held (as iOS reports it); the window is what the page box gives.
const OUTER = { width: 466, height: 678 };
const INNER = { width: 626, height: 890 };
const IPHONE = { width: 390, height: 844 };
const screenOf = (win) => (Math.max(win.width, win.height) > 700 ? INNER : OUTER);
const covers = (win, { scale, view }) => view.width * scale >= win.width && view.height * scale >= win.height;
const tiles = ({ view }) => [view.width / TILE, view.height / TILE];

test("each Duo screen, upright or sideways, is covered at a whole-number zoom and shows the minimum of tiles", () => {
    for (const [name, win] of Object.entries(DUO)) {
        const f = fit(win, screenOf(win));
        assert.ok(Number.isInteger(f.scale) && f.scale >= 1, name);
        assert.ok(covers(win, f), `${name}: no bare strip of page`);
        const [across, down] = tiles(f);
        assert.ok(Math.min(across, down) >= MIN_SHORT && Math.max(across, down) >= MIN_LONG, `${name}: ${across} x ${down} tiles`);
    }
    assert.deepEqual(fit(DUO["outer, sideways"], OUTER), { scale: 3, view: { width: 226, height: 156 } });
    assert.deepEqual(fit(DUO["inner, sideways"], INNER), { scale: 3, view: { width: 297, height: 209 } });
});

test("turning a Duo keeps the same zoom and about the same area of the map", () => {
    for (const screen of ["outer", "inner"]) {
        const size = screen === "outer" ? OUTER : INNER;
        const up = fit(DUO[`${screen}, upright`], size);
        const side = fit(DUO[`${screen}, sideways`], size);
        assert.equal(side.scale, up.scale, screen);
        const ratio = (side.view.width * side.view.height) / (up.view.width * up.view.height);
        assert.ok(ratio > 0.9 && ratio < 1.1, `${screen}: ${ratio}`);
    }
});

test("Safari's toolbars showing or hiding do not change the zoom on the Duo's outer screen", () => {
    // Sideways, the page box is about 420 tall with the toolbars and 466 without; upright, about 590 and 678.
    for (const [bars, bare] of [
        [
            { width: 678, height: 420 },
            { width: 678, height: 466 }
        ],
        [
            { width: 466, height: 590 },
            { width: 466, height: 678 }
        ]
    ]) {
        assert.equal(fit(bars, OUTER).scale, 3, `${bars.width}x${bars.height}`);
        assert.equal(fit(bare, OUTER).scale, 3, `${bare.width}x${bare.height}`);
        assert.ok(covers(bars, fit(bars, OUTER)));
    }
});

test("a phone held sideways keeps its doubled zoom and its view exactly, with or without the toolbars", () => {
    assert.deepEqual(fit({ width: 844, height: 390 }, IPHONE), { scale: 4, view: { width: 211, height: 98 } });
    assert.equal(fit({ width: 844, height: 340 }, IPHONE).scale, 4, "the toolbars showing");
    assert.deepEqual(fit({ width: 932, height: 430 }, { width: 430, height: 932 }), { scale: 4, view: { width: 233, height: 108 } });
    assert.ok(430 < SHORT_SCREEN && SHORT_SCREEN <= 466, "short covers phones, not the Duo's outer screen");
    const [across, down] = tiles(fit({ width: 844, height: 390 }, IPHONE));
    assert.ok(down >= MIN_SHORT && across >= MIN_LONG);
});

test("a phone held upright keeps the desktop rule's zoom, and the keyboard coming up does not double it", () => {
    for (const [win, screen] of [
        [{ width: 390, height: 844 }, IPHONE],
        [
            { width: 430, height: 932 },
            { width: 430, height: 932 }
        ]
    ]) {
        const f = fit(win, screen);
        assert.deepEqual(f, fit(win), `${win.width}x${win.height}`);
        assert.ok(covers(win, f));
    }
    assert.deepEqual(fit({ width: 390, height: 844 }, IPHONE), { scale: 3, view: { width: 130, height: 282 } });
    assert.equal(fit({ width: 390, height: 420 }, IPHONE).scale, 3, "upright with the keyboard up: short but not sideways");
});

// Proposed, for the design owner (docs/systems/window-fit.md): a tablet turned keeps the zoom it has upright, as the Duo does, rather than
// doubling as a phone does (it was 6 for an iPad and 8 for an iPad Pro held sideways, a narrower view than a phone's).
test("a tablet turned sideways keeps the zoom it has upright", () => {
    for (const [screen, scale] of [
        [{ width: 820, height: 1180 }, 5],
        [{ width: 1024, height: 1366 }, 5]
    ]) {
        const up = fit(screen, screen);
        const side = fit({ width: screen.height, height: screen.width }, screen);
        assert.equal(up.scale, scale, `${screen.width}x${screen.height}`);
        assert.equal(side.scale, scale, `${screen.height}x${screen.width}`);
        assert.equal(up.scale, fit(screen).scale, "upright, as the desktop rule");
    }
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
