// Day 1, the family tent: the opening, the pamphlet and the family. Plays the real world headlessly (`pnpm test`).
import assert from "node:assert/strict";
import test from "node:test";
import { createWorld } from "../src/game/index.ts";
import { PAMPHLET } from "../src/content/ch1/day-1/tent.ts";
import { TILE, advance, tap, rubbleBlocks, open, walk, goTo, faceTile, talk, takeNewspaper, leaveTent, outside } from "./helpers.mjs";

test("the day opens in the family tent, with the family talking, and nothing to do yet", () => {
    const w = createWorld();
    assert.equal(w.place(), "tent");
    assert.equal(w.story.phase, "tent");
    // The player gets a few quiet seconds to look at the tent before anyone speaks.
    assert.equal(w.story.busy, false);
    advance(w, 60);
    assert.equal(w.story.busy, false, "still quiet a second in");
    for (let i = 0; i < 1200 && !w.story.busy; i += 1) advance(w);
    assert.equal(w.story.busy, true);
    assert.equal(w.story.quest, "");
    const speakers = new Set();
    for (let i = 0; i < 2000 && w.story.busy; i += 1) {
        speakers.add(w.story.dialogue.line?.speaker);
        tap(w, "a");
    }
    assert.ok(!speakers.has("Father"), "the father has not spoken: he is still outside");
    assert.equal(w.story.fatherEntering, true);
    assert.equal(w.story.busy, false);
    advance(w, 300);
    for (let i = 0; i < 2000 && w.story.busy; i += 1) {
        speakers.add(w.story.dialogue.line?.speaker);
        tap(w, "a");
    }
    for (const who of ["Lina", "Mother", "Father"]) assert.ok(speakers.has(who), who);
    assert.equal(w.story.newspaperWith, "mother", "the father gave it to her mother");
    assert.equal(w.story.pamphletOpen, false, "it does not open until Nour has taken it");
    takeNewspaper(w);
    assert.equal(w.story.pamphletOpen, true, "the pamphlet opens after Nour takes it from her mother");
    assert.equal(w.story.phase, "tent");
    tap(w, "a");
    for (let i = 0; i < 2000 && w.story.busy; i += 1) tap(w, "a");
    assert.equal(w.story.phase, "errand");
    assert.match(w.story.quest, /ask around/i);
    assert.doesNotMatch(w.story.quest, /blue/, "the quest does not name the tent: the player asks the neighbours");
});

test("the pamphlet is friendly to everyone: it names no one who returned the land", () => {
    const text = [PAMPHLET.headline, PAMPHLET.subhead, ...PAMPHLET.paragraphs].join(" ");
    assert.match(PAMPHLET.headline, /Oliveland Is Back to Oliveans/);
    assert.match(text, /reconcil/i);
    assert.doesNotMatch(text, /\b(return(ed|s)?|gave|give|handed|surrender|retreat|withdr[ae]w|occup|enemy|army|forces|invad)/i);
    assert.equal(createWorld().story.pamphletOpen, false, "it is not open until Nour takes it");
});

test("after the news Nour can be walked about the tent and out through the gap into the camp", () => {
    const w = createWorld();
    leaveTent(w);
    const [x, y] = [w.hero.x, w.hero.y];
    w.game.input.press("right");
    advance(w, 6);
    w.game.input.release("right");
    advance(w, 1);
    assert.ok(w.hero.x !== x || w.hero.y !== y, "she walks");
    // The walls hold: left, up and the near wall beside the gap all stop her.
    walk(w, "up", 200);
    assert.ok(w.hero.y + 16 >= 28, "stopped at the back wall");
    assert.equal(w.place(), "tent");
    goTo(w, 3, 4);
    walk(w, "down", 30);
    assert.equal(w.place(), "camp");
    assert.deepEqual([w.hero.tx, w.hero.ty], [6, 8], "at her tent's door");
    assert.equal(rubbleBlocks(w).length, 0, "the rubble is at the old house, not in the camp");
});

test("the family stays in the tent, and each person says more than one thing", () => {
    const w = createWorld();
    leaveTent(w);
    const ids = w
        .people()
        .map((p) => p.id)
        .sort();
    assert.deepEqual(ids, ["father", "lina", "mother", "sister"]);
    const mother = w.people().find((p) => p.id === "mother");
    faceTile(w, Math.round(mother.x / 16), Math.round(mother.y / 16), 1);
    const said = [];
    for (let i = 0; i < 2; i += 1) {
        tap(w, "a");
        assert.equal(w.story.busy, true);
        said.push(w.story.dialogue.line.text);
        talk(w);
    }
    assert.notEqual(said[0], said[1], "she has more than one line");
});

test("the father never walks through Nour while he comes in", () => {
    const w = createWorld();
    for (let i = 0; i < 1200 && !w.story.busy; i += 1) advance(w);
    talk(w);
    assert.equal(w.story.fatherEntering, true);
    const apart = (a, b) => Math.abs(a.x - b.x) >= 10 || Math.abs(a.y - b.y) >= 4;
    for (let i = 0; i < 600 && w.story.fatherEntering; i += 1) {
        advance(w);
        const father = w.people().find((p) => p.id === "father");
        assert.ok(apart(father, w.hero), `frame ${i}: the father is apart from Nour`);
    }
});

test("Nour cannot walk across the family's bed, and can still talk to Lina lying on it", () => {
    const w = createWorld();
    leaveTent(w);
    goTo(w, 3, 4);
    walk(w, "left", 3 * TILE);
    assert.ok(w.hero.x >= 48 - 3, `stopped at the bed, not on it (x = ${w.hero.x})`);
    const lina = w.people().find((p) => p.id === "lina");
    faceTile(w, Math.round(lina.x / 16), Math.round(lina.y / 16), 1);
    tap(w, "a");
    assert.equal(w.story.busy, true, "Lina answers");
    assert.equal(w.story.dialogue.line.speaker, "Lina");
});

test("Nour cannot walk through Rana sitting on the rug", () => {
    const w = createWorld();
    leaveTent(w);
    goTo(w, 5, 4);
    walk(w, "up", 4 * TILE);
    const rana = w.people().find((p) => p.id === "sister");
    assert.ok(w.hero.y + 12 >= rana.y + 22 - 1, `stopped below Rana, not on her (y = ${w.hero.y})`);
});

test("the quiet pause at the start of the day ends at once on any button, and the first words begin", () => {
    for (const action of ["a", "b", "start", "left"]) {
        const w = createWorld();
        advance(w, 30);
        assert.equal(w.story.busy, false, "quiet at first");
        w.game.input.press(action);
        advance(w, 2);
        w.game.input.release(action);
        advance(w, 2);
        assert.equal(w.story.busy, true, `${action} skips the pause`);
    }
    // Skipping again once the words have begun changes nothing: A just moves the text on.
    const w = createWorld();
    w.story.skipOpening();
    advance(w, 3);
    assert.equal(w.story.busy, true);
    w.story.skipOpening();
    assert.equal(w.story.busy, true);
});
