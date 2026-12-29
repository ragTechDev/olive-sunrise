// The title scene (docs/systems/title-scene.md): who stands in the gathering, where it stands in a window of any shape, and how lightly it moves.
import assert from "node:assert/strict";
import test from "node:test";
import { LOOK_OF } from "../src/npcs/index.ts";
import { setPlayerChoice } from "../src/player/index.ts";
import { GATHERING, GATHERING_REACH, WAVER, gatheringAt, idleAt, isWide, titleCamera } from "../src/systems/title/rules.ts";
import { titleView } from "../src/ui/title-view.ts";
import { fit } from "../src/fit.ts";
import { titleBackdrop } from "../src/places/index.ts";
import { mapTileSize, TILE_SIZE } from "@ragtechdev/pixel-sprites";

// The windows the scene must read in: desktops, a phone held either way, an ultra-wide.
const WINDOWS = [
    [{ width: 1440, height: 900 }, false],
    [{ width: 1280, height: 720 }, false],
    [{ width: 1920, height: 1080 }, false],
    [{ width: 3440, height: 1440 }, false],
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
