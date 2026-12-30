// The title scene (docs/systems/title-scene.md): who stands in the gathering, where it stands in a window of any shape, and how lightly it moves.
import assert from "node:assert/strict";
import test from "node:test";
import { LOOK_OF } from "../src/npcs/index.ts";
import { NOUR_LOOK, playerChoice, playerLook, setPlayerChoice } from "../src/player/index.ts";
import { choiceIn } from "../src/saves.ts";
import { GATHERING, GATHERING_REACH, WAVER, gatheringAt, idleAt, isWide, titleCamera, titleLayout } from "../src/systems/title/rules.ts";
import { COLUMN_GAP, COLUMN_WIDE } from "../src/systems/title/tuning.ts";
import { titleView } from "../src/ui/title-view.ts";
import { createHandOver } from "../src/title-keys.ts";
import { fit } from "../src/fit.ts";
import { titleBackdrop } from "../src/places/index.ts";
import { mapTileSize, TILE_SIZE } from "@ragtechdev/pixel-sprites";

// The windows the scene must read in: desktops, a phone held either way, an ultra-wide.
const WINDOWS = [
    [{ width: 1440, height: 900 }, false],
    [{ width: 1280, height: 720 }, false],
    [{ width: 1920, height: 1080 }, false],
    [{ width: 2560, height: 1080 }, false],
    [{ width: 3440, height: 1440 }, false],
    [{ width: 3840, height: 1080 }, false],
    [{ width: 844, height: 390 }, true],
    [{ width: 390, height: 844 }, false]
];

test("the gathering is Nour among her family and neighbours, everyone a person the game knows", () => {
    const ids = GATHERING.map((p) => p.id);
    assert.ok(ids.includes("nour"));
    assert.equal(new Set(ids).size, ids.length, "nobody twice");
    for (const id of ids) assert.ok(LOOK_OF[id], `${id} has a look`);
    assert.ok(ids.includes(WAVER));
    const nour = GATHERING.find((p) => p.id === "nour");
    assert.equal(nour.dy, 0, "she stands in the front row");
});

test("Nour is drawn with the look the player chose", () => {
    setPlayerChoice({ look: { ...LOOK_OF.nour, hairColor: "black" } });
    assert.equal(LOOK_OF.nour.hairColor, "black");
    setPlayerChoice({});
});

test("the title shows the look and the names the auto save holds, read before the game is made, and the defaults for a damaged save", () => {
    const store = (text) => ({ getItem: (k) => (k === "olive-sunrise:save:auto" ? text : null) });
    const save = { version: 5, story: {}, place: "house", hero: { x: 0, y: 0, facing: "down" }, yard: [], inside: [] };
    try {
        setPlayerChoice(choiceIn(store(JSON.stringify({ ...save, player: { look: NOUR_LOOK, name: "Layla", camp: "Sea Camp" } }))));
        assert.equal(playerChoice().name, "Layla");
        assert.deepEqual(playerLook(), NOUR_LOOK);
        assert.equal(titleView(false).picture, "Layla and her neighbours stand together in Sea Camp at sunrise.");
        for (const damaged of [
            null,
            "{not json",
            JSON.stringify({ ...save, version: 1, player: { name: "Layla" } }),
            JSON.stringify("junk")
        ]) {
            setPlayerChoice({ name: "Layla" });
            setPlayerChoice(choiceIn(store(damaged)));
            assert.equal(playerChoice().name, undefined, String(damaged));
            assert.match(titleView(false).picture, /^Nour and her neighbours/);
        }
        const shut = {
            getItem: () => {
                throw new Error("storage is shut");
            }
        };
        assert.equal(choiceIn(shut).name, undefined);
    } finally {
        setPlayerChoice({});
    }
});

test("in every window the whole gathering is in the picture, on the right of a phone held sideways and in the middle otherwise", () => {
    for (const [win, phoneLandscape] of WINDOWS) {
        const { view } = fit(win, phoneLandscape);
        const at = gatheringAt(view);
        assert.ok(at.x - GATHERING_REACH.half >= 0 && at.x + GATHERING_REACH.half <= view.width, `${win.width}x${win.height} across`);
        assert.ok(at.y - GATHERING_REACH.up >= 0 && at.y <= view.height, `${win.width}x${win.height} down`);
        if (isWide(view)) assert.ok(at.x > view.width / 2, "a wide window keeps the left for the sign");
        else assert.equal(at.x, Math.round(view.width / 2));
    }
    assert.equal(isWide(fit({ width: 844, height: 390 }, true).view), true);
    assert.equal(isWide(fit({ width: 1440, height: 900 }).view), false);
});

test("the sign's layout is decided only in code, from the same view the gathering is placed for", async () => {
    const { readFileSync } = await import("node:fs");
    const css = readFileSync(new URL("../src/ui/TitleScreen.css", import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    assert.doesNotMatch(css, /@media[^{]*aspect-ratio/, "no media query of its own to disagree with isWide");
    assert.match(css, /\.title-screen\[data-wide\]/);
    // Upright and on a desktop, the buttons stand just under the gathering's feet, which the code passes in, not at the bottom of the page.
    assert.match(css, /\.title-screen__menu\s*\{[^}]*top:\s*calc\(var\(--feet/);
    assert.match(readFileSync(new URL("../src/title.ts", import.meta.url), "utf8"), /screen\.layout\(titleLayout\(fit\.view\)\)/);
    assert.match(css, /\.title-screen\[data-wide\] \.title-screen__head\s*\{[^}]*right:\s*calc\(\(1 - var\(--column-end/);
    // 19:10 exactly is not wide, for the gathering and so for the sign: it stays in the middle, under the sign at the top.
    const { view } = fit({ width: 1900, height: 1000 });
    assert.equal(isWide(view), false);
    assert.equal(gatheringAt(view).x, Math.round(view.width / 2));
});

test("in a wide window the sign and the buttons stand just left of the gathering, and the two together sit near the middle", () => {
    for (const [win, phoneLandscape] of WINDOWS) {
        const { view } = fit(win, phoneLandscape);
        if (!isWide(view)) continue;
        const at = gatheringAt(view);
        const layout = titleLayout(view);
        const end = layout.columnEnd * view.width;
        const left = at.x - GATHERING_REACH.half;
        assert.equal(layout.wide, true);
        assert.ok(end < left && left - end <= COLUMN_GAP + 1, `${win.width}x${win.height}: the column ends just left of the people`);
        // The column and the gathering, as one block, have about as much picture on their left as on their right.
        const start = end - COLUMN_WIDE;
        const right = view.width - (at.x + GATHERING_REACH.half);
        assert.ok(Math.abs(start - right) <= 2, `${win.width}x${win.height}: ${start} left, ${right} right`);
    }
});

test("the backdrop covers every window, with no bare strip of page", () => {
    const map = titleBackdrop();
    const size = mapTileSize(map);
    for (const [win, phoneLandscape] of WINDOWS) {
        const { view } = fit(win, phoneLandscape);
        const camera = titleCamera(view);
        assert.ok(camera.x >= 0 && camera.y >= 0, `${win.width}x${win.height}`);
        assert.ok(
            camera.x + view.width <= size.width * TILE_SIZE && camera.y + view.height <= size.height * TILE_SIZE,
            `${win.width}x${win.height}`
        );
    }
});

test("they move lightly: a blink now and then, never all at once, the child's wave, and no smile", () => {
    let blinks = 0;
    let waves = 0;
    for (let s = 0; s < 60; s += 0.05) {
        const poses = GATHERING.map((p, i) => idleAt(i, p.id, s));
        const closed = poses.filter((p) => p.eyePose === "closed").length;
        assert.ok(closed < GATHERING.length / 2, `at ${s.toFixed(2)} s ${closed} blink together`);
        blinks += closed;
        for (const [i, p] of poses.entries()) {
            assert.equal(p.expression, undefined, "smiles are kept for the story");
            if (p.armPose === "wave") {
                assert.equal(GATHERING[i].id, WAVER);
                waves += 1;
            }
        }
    }
    assert.ok(blinks > 0 && waves > 0);
});

test("the sign is the game's name from the words, and the keys are not shown on a touch screen", () => {
    const keys = titleView(false);
    assert.equal(keys.sign, "Olive Sunrise");
    assert.ok(keys.keys.length > 0);
    assert.equal(titleView(true).keys, "");
    assert.match(keys.picture, /^Nour and her neighbours/, "the picture's words name her by the chosen name");
});

test("a key that leaves the title leaves it only once released, so its repeats and keyup never reach the game", () => {
    let left = 0;
    const handOver = createHandOver(() => (left += 1));
    assert.equal(handOver.waiting, false);
    handOver.leave("Space");
    assert.equal(left, 0, "not while Space is still down");
    assert.equal(handOver.waiting, true, "its auto-repeat is the title's");
    assert.equal(handOver.up("ArrowLeft"), true, "another key's release is kept too");
    assert.equal(left, 0);
    handOver.leave("KeyZ");
    handOver.leave();
    assert.equal(left, 0, "nothing else leaves while it waits");
    assert.equal(handOver.up("Space"), true, "the chosen key's release is the title's, not the game's");
    assert.equal(left, 1);
    assert.equal(handOver.waiting, false);
    assert.equal(handOver.up("Space"), false);
    handOver.leave();
    handOver.blur();
    assert.equal(left, 1, "it leaves once");

    let clicked = 0;
    createHandOver(() => (clicked += 1)).leave();
    assert.equal(clicked, 1, "a click or a tap leaves at once");
    let blurred = 0;
    const lost = createHandOver(() => (blurred += 1));
    lost.leave("Enter");
    lost.blur();
    assert.equal(blurred, 1, "a window that loses the focus may never hear the key come up");
});
