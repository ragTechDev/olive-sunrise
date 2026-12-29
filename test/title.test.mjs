// The title scene (docs/systems/title-scene.md): who stands in the gathering, where it stands in a window of any shape, and how lightly it moves.
import assert from "node:assert/strict";
import test from "node:test";
import { LOOK_OF } from "../src/npcs/index.ts";
import { setPlayerChoice } from "../src/player/index.ts";
import { GATHERING, GATHERING_REACH, WAVER, gatheringAt, idleAt, isWide, titleCamera, titleMenu } from "../src/systems/title/rules.ts";
import { titleView } from "../src/ui/title-view.ts";
import { fit } from "../src/fit.ts";
import { titleBackdrop } from "../src/places/index.ts";
import { AUTO, clearSave, createSaves, saveStatus } from "../src/saves.ts";
import { createWorld } from "../src/world/index.ts";
import { reachYard } from "./helpers.mjs";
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
    const keys = titleView(titleMenu("ok").view, false);
    assert.equal(keys.sign, "Olive Sunrise");
    assert.ok(keys.keys.length > 0);
    assert.equal(titleView(titleMenu("ok").view, true).keys, "");
    assert.match(keys.picture, /^Nour and her neighbours/, "the picture's words name her by the chosen name");
});

/** A stand-in for the browser's localStorage. */
const storage = () => {
    const data = new Map();
    return {
        getItem: (k) => data.get(k) ?? null,
        setItem: (k, v) => void data.set(k, String(v)),
        removeItem: (k) => void data.delete(k),
        get length() {
            return data.size;
        },
        key: (i) => [...data.keys()][i] ?? null
    };
};
const labels = (menu) => titleView(menu.view, false).options.map((o) => o.label);

test("with no save the title offers New game alone, and it starts at once without asking", () => {
    const menu = titleMenu("none");
    assert.deepEqual(labels(menu), ["New game"]);
    menu.choose();
    assert.equal(menu.chosen, "new");
    assert.equal(titleView(menu.view, false).question, "");
});

test("with a save Continue is under the cursor first and goes on with it", () => {
    const menu = titleMenu("ok");
    assert.deepEqual(labels(menu), ["Continue", "New game"]);
    assert.equal(menu.view.cursor, 0);
    menu.choose();
    assert.equal(menu.chosen, "continue");
});

test("New game over a save asks first, with No under the cursor; No (or Esc) keeps the save and goes back, Yes starts again", () => {
    const menu = titleMenu("ok");
    menu.move("down");
    menu.choose();
    assert.equal(menu.chosen, undefined);
    const asking = titleView(menu.view, false);
    assert.match(asking.question, /erased/);
    assert.deepEqual(
        asking.options.map((o) => o.label),
        ["No, keep my game", "Yes, start again"]
    );
    assert.equal(menu.view.cursor, 0, "No first: she must move to say yes");
    menu.choose();
    assert.equal(menu.chosen, undefined);
    assert.deepEqual(labels(menu), ["Continue", "New game"], "back on the title scene");
    menu.choose(1);
    menu.back();
    assert.equal(menu.view.asking, false, "Esc goes back too");
    menu.choose(1);
    menu.move("right");
    menu.choose();
    assert.equal(menu.chosen, "new");
});

test("a save that cannot be read: Continue says so, cannot be chosen again, and New game is under the cursor", () => {
    const menu = titleMenu("unreadable");
    menu.choose();
    assert.equal(menu.chosen, undefined);
    const view = titleView(menu.view, false);
    assert.match(view.message, /could not be opened/);
    assert.deepEqual(
        view.options.map((o) => [o.label, o.on, o.off]),
        [
            ["Continue", false, true],
            ["New game", true, false]
        ]
    );
    menu.move("up");
    assert.equal(menu.view.cursor, 1, "the cursor passes over what cannot be chosen");
    menu.choose(0);
    assert.equal(menu.chosen, undefined);
    menu.choose(1);
    assert.equal(menu.view.asking, true, "it still asks before erasing it");
});

test("the title scene tells a save that loads from none, a damaged one and one from another version, without making a world", () => {
    const store = storage();
    assert.equal(saveStatus(store), "none");
    const w = createWorld();
    reachYard(w);
    assert.equal(createSaves(w, store).save(), true);
    assert.equal(saveStatus(store), "ok");
    const text = store.getItem(`olive-sunrise:save:${AUTO}`);
    store.setItem(`olive-sunrise:save:${AUTO}`, text.slice(0, 40));
    assert.equal(saveStatus(store), "unreadable", "damaged");
    store.setItem(`olive-sunrise:save:${AUTO}`, JSON.stringify({ ...JSON.parse(text), version: 1 }));
    assert.equal(saveStatus(store), "unreadable", "another version");
    assert.equal(createSaves(createWorld(), store).load(), false, "and it does not load either");
    clearSave(store);
    assert.equal(saveStatus(store), "none");
});
