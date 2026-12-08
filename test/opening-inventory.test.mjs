// Holding is not keeping: a thing she picks up is in her hands; B (or E) keeps it in a bag of five; the bag panel takes things out; and the
// give-to-Huda panel chooses several things to hand over together.
import assert from "node:assert/strict";
import test from "node:test";
import { createWorld } from "../src/world/index.ts";
import { BAG_SLOTS, add, bagUsed, bagSpace, keep as keepItems, pickUp } from "../src/systems/items/rules.ts";
import { createState } from "../src/story/state.ts";
import { keepTipShown, panelView } from "../src/ui/view.ts";
import { advance, faceTile, gatherCardboard, getPencil, goTo, keep, leaveBlue, talk, tap, toGather, walk } from "./helpers.mjs";

/** A world with the opening at the cardboard stage, none picked up yet. */
const atGather = () => {
    const w = createWorld();
    toGather(w);
    leaveBlue(w);
    return w;
};

test("the bag holds five things: more go to her hands, then stay there, and nothing is lost", () => {
    const s = createState();
    assert.equal(BAG_SLOTS, 5);
    for (let i = 0; i < 5; i += 1) assert.equal(add(s, "copper-scrap"), true);
    assert.equal(bagUsed(s), 5);
    assert.equal(bagSpace(s), 0);
    assert.equal(add(s, "copper-scrap"), true, "a sixth waits in her hands");
    assert.equal(s.held.length, 1);
    assert.equal(s.items["copper-scrap"], 6, "and it is still hers");
    assert.equal(keepItems(s).stayed, 1, "keeping it finds no room");
});

test("a picked-up thing is held, not kept, until she keeps it", () => {
    const s = createState();
    assert.equal(pickUp(s, "cardboard"), true);
    assert.deepEqual(s.held, ["cardboard"]);
    assert.equal(bagUsed(s), 0);
    assert.equal(keepItems(s).kept, 1);
    assert.deepEqual(s.held, []);
    assert.equal(bagUsed(s), 1);
});

test("a first piece of cardboard is held: the tip says how to keep it, B keeps it, and the tip never returns", () => {
    const w = atGather();
    assert.equal(keepTipShown(w.story), false, "nothing in her hands yet");
    gatherCardboard(w);
    assert.equal(w.story.held.length, 3, "three pieces in her hands");
    assert.equal(w.story.bagUsed, 0, "none in the bag");
    assert.equal(w.story.holding, true);
    assert.equal(keepTipShown(w.story), true, "the tip shows");
    keep(w);
    assert.equal(w.story.held.length, 0);
    assert.equal(w.story.holding, false);
    assert.equal(w.story.bagUsed, 3);
    assert.equal(keepTipShown(w.story), false);
    assert.equal(w.story.keptEver, true);
});

test("the pockets panel shows five squares for her pockets and five for her hands, empty frames where nothing is", () => {
    const w = atGather();
    gatherCardboard(w);
    keep(w);
    w.story.toggleBag();
    const view = panelView(w.story);
    assert.equal(view.open, true);
    assert.equal(view.bag.length, 5);
    assert.equal(view.hands.length, 5);
    assert.equal(view.bag.filter((s) => s.id).length, 3, "three kept");
    assert.equal(view.hands.filter((s) => s.id).length, 0, "none held");
    tap(w, "a"); // the first one out
    assert.equal(w.story.held.length, 1);
    assert.equal(panelView(w.story).hands.filter((s) => s.id).length, 1);
    tap(w, "down"); // to the hands row: the held one
    tap(w, "a"); // and back in
    assert.equal(w.story.held.length, 0);
    tap(w, "b");
    assert.equal(panelView(w.story).open, false);
});

test("Huda, finding the things still in her pockets, says how to take them out; then what she holds is given, with no choosing", () => {
    const w = atGather();
    gatherCardboard(w);
    getPencil(w);
    keep(w);
    assert.equal(w.story.bagUsed, 4);
    goTo(w, 14, 12);
    walk(w, "up", 24);
    faceTile(w, 3, 3, 1);
    tap(w, "a");
    assert.match(w.story.dialogue.line.text, /Press I/, "the keys are named");
    assert.match(w.story.dialogue.line.text, /pockets/);
    talk(w);
    // She opens her pockets and takes each thing into her hands.
    w.story.toggleBag();
    for (let i = 0; i < 4; i += 1) tap(w, "a");
    assert.equal(w.story.held.length, 4);
    tap(w, "b");
    tap(w, "a");
    assert.equal(w.story.panel, undefined, "no panel: everything in her hands is given");
    advance(w, 90);
    talk(w);
    assert.equal(w.story.items.cardboard ?? 0, 0, "the cardboard went to Huda");
    assert.equal(w.story.items.pencil ?? 0, 0);
});

test("Huda, given the wrong number, says what she sees and what is still missing, and that some are in her pockets", () => {
    const w = atGather();
    gatherCardboard(w);
    keep(w);
    w.story.toggleBag();
    tap(w, "a");
    tap(w, "a"); // two of the three out, the first put... one back in: take out then the cursor moves on
    tap(w, "b");
    const held = w.story.held.length;
    assert.ok(held >= 1 && held < 3);
    goTo(w, 14, 12);
    walk(w, "up", 24);
    faceTile(w, 3, 3, 1);
    tap(w, "a");
    assert.match(w.story.dialogue.line.text, new RegExp(`${held} ${held === 1 ? "piece" : "pieces"} of cardboard and no pencil`));
    assert.match(w.story.dialogue.line.text, /still in your pockets/);
    talk(w);
    assert.equal(w.story.items.cardboard, 3, "nothing was taken");
});
