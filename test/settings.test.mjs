// The settings sheet: it opens, the game waits, and a new game is asked about before anything is erased.
import assert from "node:assert/strict";
import test from "node:test";
import { createWorld } from "../src/world/index.ts";
import { settingsStep } from "../src/systems/settings/rules.ts";
import { settingsView } from "../src/ui/view.ts";
import { SETTINGS_NEW, SETTINGS_SURE } from "../src/systems/settings/text.ts";
import { advance, tap } from "./helpers.mjs";

test("it opens and shuts, and the arrows move between the two choices", () => {
    const s = settingsStep();
    assert.equal(s.view.open, false);
    s.toggle();
    assert.deepEqual(s.view.options.length, 2);
    s.move("down");
    assert.equal(s.view.cursor, 1);
    s.move("down");
    assert.equal(s.view.cursor, 0, "it wraps");
    s.choose(0); // back to the game
    assert.equal(s.view.open, false);
});

test("a new game asks first: no is the first answer, B goes back, and only yes starts again", () => {
    const s = settingsStep();
    s.toggle();
    s.choose(1);
    assert.equal(s.view.confirming, true);
    assert.equal(s.view.cursor, 0, "the cursor starts on no");
    s.back();
    assert.equal(s.view.confirming, false);
    s.choose(1);
    s.choose(0); // no
    assert.equal(s.takeNewGame(), false);
    s.toggle();
    s.choose(1);
    s.move("down");
    s.choose(); // yes
    assert.equal(s.takeNewGame(), true);
    assert.equal(s.takeNewGame(), false, "read once");
    assert.equal(s.view.open, false);
});

test("the sheet's words come from the content, and while it is open the world waits", () => {
    const w = createWorld();
    let started = 0;
    w.onNewGame(() => (started += 1));
    w.story.toggleSettings();
    const view = settingsView(w.story);
    assert.equal(view.open, true);
    assert.ok(view.options.some((o) => o.label === SETTINGS_NEW));
    assert.ok(view.note.length > 0, "it says the game is paused");
    const hour = w.story.clock.hour;
    const [x, y] = [w.hero.x, w.hero.y];
    w.game.input.press("right");
    advance(w, 60);
    w.game.input.release("right");
    assert.deepEqual([w.hero.x, w.hero.y], [x, y], "she does not walk");
    assert.equal(w.story.clock.hour, hour, "the clock stands still");
    w.story.chooseSettings(1);
    assert.equal(settingsView(w.story).question, SETTINGS_SURE);
    w.story.chooseSettings(1);
    advance(w, 2);
    assert.equal(started, 1, "the page is told to start again");
    assert.equal(w.story.settings.open, false);
    assert.ok(w.story.clock.hour >= hour);
    tap(w, "b");
});
