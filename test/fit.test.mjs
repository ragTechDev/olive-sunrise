import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { fit, MIN_TILES, SHORT_SCREEN, shortSideways } from "../src/fit.ts";

// The window fit (docs/systems/window-fit.md): the zoom and the view, in game pixels, for each window the game is played in.
const TILE = 16;
// Touch screens' sizes, the same whichever way they are held (as iOS reports them).
const OUTER = { width: 466, height: 678 };
const INNER = { width: 626, height: 890 };
const IPHONE = { width: 390, height: 844 };
const PRO_MAX = { width: 430, height: 932 };
const SE = { width: 375, height: 667 };
const ANDROID = { width: 360, height: 800 };
const FOLD = { width: 344, height: 882 };
const IPAD = { width: 820, height: 1180 };
const IPAD_PRO = { width: 1024, height: 1366 };

/** The screen held one way: `landscape` comes from the screen, as `touchScreen` reads it, not from the window. */
const up = (screen) => ({ screen, landscape: false });
const side = (screen) => ({ screen, landscape: true });
/** The whole screen as the window (a home-screen web app), upright or turned. */
const whole = (screen) => ({ width: screen.width, height: screen.height });
const turned = (screen) => ({ width: screen.height, height: screen.width });

const covers = (win, { scale, view }) => view.width * scale >= win.width && view.height * scale >= win.height;
const tiles = ({ view }) => [view.width / TILE, view.height / TILE];
const showsTheLeast = (f) => {
    const [across, down] = tiles(f);
    return Math.min(across, down) >= MIN_TILES.short && Math.max(across, down) >= MIN_TILES.long;
};

test("each Duo screen, upright or sideways, is covered at a whole-number zoom and shows the minimum of tiles", () => {
    for (const screen of [OUTER, INNER]) {
        for (const [win, held] of [
            [whole(screen), up(screen)],
            [turned(screen), side(screen)]
        ]) {
            const f = fit(win, held);
            const name = `${win.width}x${win.height}`;
            assert.ok(Number.isInteger(f.scale) && f.scale >= 1, name);
            assert.ok(covers(win, f), `${name}: no bare strip of page`);
            assert.ok(showsTheLeast(f), `${name}: ${tiles(f)} tiles`);
        }
    }
    assert.deepEqual(fit(turned(OUTER), side(OUTER)), { scale: 3, view: { width: 226, height: 156 } });
    assert.deepEqual(fit(turned(INNER), side(INNER)), { scale: 3, view: { width: 297, height: 209 } });
});

test("turning a Duo keeps the same zoom and about the same area of the map", () => {
    for (const screen of [OUTER, INNER]) {
        const a = fit(whole(screen), up(screen));
        const b = fit(turned(screen), side(screen));
        assert.equal(b.scale, a.scale);
        const ratio = (b.view.width * b.view.height) / (a.view.width * a.view.height);
        assert.ok(ratio > 0.9 && ratio < 1.1, `${screen.width}: ${ratio}`);
    }
});

test("Safari's toolbars showing or hiding do not change the zoom on the Duo's outer screen", () => {
    // Sideways, the page box is about 420 tall with the toolbars and 466 without; upright, about 590 and 678.
    for (const [bars, bare, held] of [
        [{ width: 678, height: 420 }, turned(OUTER), side(OUTER)],
        [{ width: 466, height: 590 }, whole(OUTER), up(OUTER)]
    ]) {
        assert.equal(fit(bars, held).scale, 3, `${bars.width}x${bars.height}`);
        assert.equal(fit(bare, held).scale, 3, `${bare.width}x${bare.height}`);
        assert.ok(covers(bars, fit(bars, held)));
    }
});

test("a phone held sideways keeps its doubled zoom and its view exactly, with or without the toolbars", () => {
    assert.deepEqual(fit(turned(IPHONE), side(IPHONE)), { scale: 4, view: { width: 211, height: 98 } });
    assert.equal(fit({ width: 844, height: 340 }, side(IPHONE)).scale, 4, "the toolbars showing");
    assert.deepEqual(fit(turned(PRO_MAX), side(PRO_MAX)), { scale: 4, view: { width: 233, height: 108 } });
    assert.ok(430 < SHORT_SCREEN && SHORT_SCREEN <= 466, "short covers phones, not the Duo's outer screen");
    assert.ok(showsTheLeast(fit(turned(IPHONE), side(IPHONE))));
});

test("a phone held upright keeps the desktop rule's zoom", () => {
    for (const screen of [IPHONE, PRO_MAX]) {
        const f = fit(whole(screen), up(screen));
        assert.deepEqual(f, fit(whole(screen)), `${screen.width}x${screen.height}`);
        assert.ok(covers(whole(screen), f));
    }
    assert.deepEqual(fit(whole(IPHONE), up(IPHONE)), { scale: 3, view: { width: 130, height: 282 } });
});

// iOS Safari and Chrome on Android lay the keyboard over the page (it shrinks only the visual viewport, and the page is 100dvh), so the window
// the fit reads keeps its size while typing. A browser that does shrink the window under the keyboard leaves it wider than tall while the screen
// is still upright: it is never doubled as if turned, and is fitted as part of the screen, showing at least the least.
test("a window left wider than tall by a keyboard is never doubled, and still shows the least", () => {
    for (const [win, held] of [
        [{ width: 390, height: 420 }, up(IPHONE)],
        [{ width: 360, height: 340 }, up(ANDROID)]
    ]) {
        const f = fit(win, held);
        const name = `${win.width}x${win.height}`;
        assert.ok(f.scale <= fit(whole(held.screen), held).scale, `${name}: not doubled`);
        assert.ok(covers(win, f) && showsTheLeast(f), `${name}: ${tiles(f)} tiles`);
    }
});

test("a small phone is never zoomed out by turning it", () => {
    for (const screen of [SE, ANDROID, FOLD]) {
        const a = fit(whole(screen), up(screen));
        const b = fit(turned(screen), side(screen));
        const name = `${screen.width}x${screen.height}`;
        assert.equal(a.scale, 3, `${name} upright`);
        assert.ok(b.scale >= a.scale, `${name}: ${b.scale} sideways against ${a.scale} upright`);
        assert.ok(covers(turned(screen), b));
        assert.ok(tiles(b)[1] >= MIN_TILES.short, `${name}: ${tiles(b)} tiles sideways`);
    }
});

// Proposed, for the design owner (docs/systems/window-fit.md): a tablet turned keeps the zoom it has upright, as the Duo does, rather than
// doubling as a phone does (it was 6 for an iPad and 8 for an iPad Pro held sideways, a narrower view than a phone's).
test("a tablet turned sideways keeps the zoom it has upright", () => {
    for (const screen of [IPAD, IPAD_PRO]) {
        const a = fit(whole(screen), up(screen));
        const b = fit(turned(screen), side(screen));
        assert.equal(a.scale, 5, `${screen.width}x${screen.height}`);
        assert.equal(b.scale, 5, `${screen.height}x${screen.width}`);
        assert.equal(a.scale, fit(whole(screen)).scale, "upright, as the desktop rule");
    }
});

test("a window that is only part of its touch screen is fitted to itself and still shows the least", () => {
    for (const [win, held] of [
        [{ width: 320, height: 1180 }, up(IPAD)], // iPad Split View, a third of the screen
        [{ width: 375, height: 820 }, side(IPAD)],
        [{ width: 800, height: 600 }, side({ width: 1080, height: 1920 })], // a window on a touch laptop
        [{ width: 412, height: 450 }, up({ width: 412, height: 915 })], // Android's split screen, upright: full width, half height
        [{ width: 820, height: 500 }, up(IPAD)] // iPad Stage Manager: full width, short
    ]) {
        const f = fit(win, held);
        const name = `${win.width}x${win.height}`;
        assert.ok(covers(win, f), name);
        assert.ok(showsTheLeast(f), `${name}: ${tiles(f)} tiles`);
        assert.ok(
            f.scale < fit(held.landscape ? turned(held.screen) : whole(held.screen), held).scale,
            `${name}: not the whole screen's zoom`
        );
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

test("the page's short-screen layout follows the short screen's zoom, not the window's shape", () => {
    assert.equal(shortSideways(turned(IPHONE), side(IPHONE)), true);
    assert.equal(shortSideways({ width: 844, height: 340 }, side(IPHONE)), true, "the toolbars showing");
    assert.equal(shortSideways(turned(SE), side(SE)), true);
    for (const [win, held] of [
        [turned(OUTER), side(OUTER)],
        [turned(INNER), side(INNER)],
        [turned(IPAD), side(IPAD)],
        [whole(IPHONE), up(IPHONE)],
        [{ width: 390, height: 420 }, up(IPHONE)],
        [{ width: 375, height: 820 }, side(IPAD)]
    ])
        assert.equal(shortSideways(win, held), false, `${win.width}x${win.height}`);
    assert.equal(shortSideways(turned(IPHONE)), false, "a desktop");
    const css = readFileSync(new URL("../src/ui/TouchPad.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    assert.match(css, /:root\[data-zoom="short"\] \.dialogue-box \{/);
    assert.doesNotMatch(css, /orientation: landscape\) \{\s*\.dialogue-box/, "the dialogue box does not key on the window's shape");
    assert.match(readFileSync(new URL("../src/main.ts", import.meta.url), "utf8"), /shortSideways\(win, touch\)/);
});
