// The opening, what she holds and where she puts it: full pockets, the box in the tent, sleeping with empty hands, the family's hints, tiredness and the
// words for each thing in the pockets. The rules are played in a story context, and the box and the bed in the real world.
import assert from "node:assert/strict";
import test from "node:test";
import { createContext } from "../src/story/context.ts";
import { handsStep } from "../src/systems/hands/rules.ts";
import { dayStep } from "../src/chapters/ch1/opening/day/rules.ts";
import { ruinStep } from "../src/chapters/ch1/opening/ruin/rules.ts";
import { createWorld } from "../src/world/index.ts";
import { panelView } from "../src/ui/view.ts";
import { thingRaster } from "../src/ui/thing.ts";
import { trimRaster } from "@ragtechdev/pixel-sprites";
import { ITEM_ABOUT } from "../src/systems/trade/text.ts";
import { advance, faceTile, leaveTent, talk, tap } from "./helpers.mjs";
import { POCKETS_FULL, STAMINA_LOW } from "../src/chapters/ch1/opening/ruin/text.ts";

/** Reads whatever is being said to its end. */
const finish = (ctx) => {
    ctx.afterUpdate(0);
    for (let i = 0; i < 30 && ctx.dialogue.active; i += 1) ctx.dialogue.advance();
    ctx.afterUpdate(0);
};

const full = () => {
    const ctx = createContext(() => false);
    ctx.s.phase = "clearing";
    ctx.s.items = { "copper-scrap": 2, "tin-scrap": 1, pencil: 1, cardboard: 1, book: 1 };
    ctx.s.held = ["book"];
    return ctx;
};

test("when her pockets are full and she tries to keep something, she says so herself, in her own box", () => {
    const ctx = full();
    const hands = handsStep(ctx);
    hands.keepHeld();
    assert.equal(ctx.dialogue.active, true);
    assert.equal(ctx.dialogue.line.text, POCKETS_FULL[0].text);
    assert.equal(ctx.dialogue.line.emote, undefined, "words in a box, not a mark");
    assert.deepEqual(ctx.s.held, ["book"], "it stays in her hands");
});

test("the box takes what she holds and gives it back; and she cannot lie down with her arms full", () => {
    const ctx = full();
    ctx.clock.set(1, 19.5);
    const hands = handsStep(ctx);
    const day = dayStep(ctx, () => hands.cannotSleep());
    day.layDown();
    assert.equal(ctx.s.bedtime, false, "not with the book in her arms");
    assert.equal(ctx.dialogue.active, true);
    finish(ctx);
    hands.useBox();
    assert.equal(ctx.s.panel.box, true, "the box opens like the pockets");
    const mineAt = hands.units().findIndex((u) => u.held);
    for (let i = 0; i < mineAt; i += 1) hands.movePanel("right");
    hands.choosePanel();
    assert.deepEqual(ctx.s.held, []);
    assert.equal(ctx.s.stash.book, 1);
    assert.equal(ctx.s.items.book ?? 0, 0);
    hands.closePanel();
    // With her hands empty she can lie down.
    finish(ctx);
    day.layDown();
    assert.equal(ctx.s.bedtime, true);
    // And in the morning the box gives it back.
    finish(ctx);
    hands.useBox();
    hands.movePanel("down");
    assert.equal(hands.units()[ctx.s.panel.cursor].boxed, true, "down moves to the box row");
    hands.choosePanel();
    assert.deepEqual(ctx.s.held, ["book"]);
    assert.equal(ctx.s.items.book, 1);
    hands.closePanel();
});

test("her family tell her where to put it when her pockets and her hands are both full, and only then", () => {
    const ctx = full();
    const hands = handsStep(ctx);
    assert.equal(hands.stashHint("mother"), true);
    assert.equal(ctx.dialogue.line.speaker, "mother");
    assert.match(ctx.dialogue.line.text, /box/);
    const roomy = createContext(() => false);
    roomy.s.held = ["book"];
    roomy.s.items = { book: 1 };
    assert.equal(handsStep(roomy).stashHint("mother"), false, "there is room in her pockets: no hint");
    assert.equal(handsStep(full()).stashHint("huda"), false, "only the family");
});

test("with her arms getting heavy she tells herself, once, until she has eaten", () => {
    const ctx = createContext(() => false);
    ctx.s.phase = "clearing";
    const ruin = ruinStep(ctx, () => {});
    ctx.s.stamina = 3;
    ruin.tick();
    assert.equal(ctx.dialogue.active, false, "plenty left");
    ctx.s.stamina = 2;
    ruin.tick();
    assert.equal(ctx.dialogue.active, true);
    assert.equal(ctx.dialogue.line.emote, STAMINA_LOW[0].emote);
    for (let i = 0; i < 20 && ctx.dialogue.active; i += 1) ctx.dialogue.advance();
    ctx.afterUpdate(0);
    ruin.tick();
    assert.equal(ctx.dialogue.active, false, "once");
    ctx.s.stamina = 6.5; // she eats
    ruin.tick();
    ctx.s.stamina = 1.5;
    ruin.tick();
    assert.equal(ctx.dialogue.active, true, "and again after a meal");
});

test("looking at a thing in the pockets says what it is", () => {
    const story = {
        panel: {
            cursor: 1,
            units: [
                { id: "pencil", held: false },
                { id: "keyboard", held: false }
            ]
        },
        bagSize: 5,
        handSize: 5
    };
    const view = panelView(story);
    assert.equal(view.about, ITEM_ABOUT.keyboard);
    assert.match(view.about, /laptop/);
    for (const id of ["copper-scrap", "tin-scrap", "bread", "copper-wire", "cardboard", "pencil", "book", "keyboard", "laptop"])
        assert.ok(ITEM_ABOUT[id], `${id} has words`);
});

test("in the real tent: A at the box puts away what she holds, and again takes it out", () => {
    const w = createWorld();
    leaveTent(w);
    assert.equal(w.place(), "tent");
    // Her family is still in the tent: she is holding a tin of scrap by the shelf, and the box is the one at the top of the room.
    w.story.itemArrived("tin-scrap");
    talk(w);
    advance(w, 5);
    assert.deepEqual(w.story.held, ["tin-scrap"]);
    // The family stroll about the tent, so wait until the way to the box is clear.
    for (let tries = 0; tries < 30; tries += 1) {
        try {
            faceTile(w, 6, 1);
            break;
        } catch {
            advance(w, 120);
        }
    }
    tap(w, "a");
    assert.equal(w.story.panel?.box, true, "A at the box opens it");
    tap(w, "a"); // the tin in her hands goes in
    assert.deepEqual(w.story.held, []);
    assert.equal(w.story.boxed["tin-scrap"], 1);
    assert.equal(w.story.bagUsed, 0);
    tap(w, "down");
    tap(w, "a"); // and out again
    assert.deepEqual(w.story.held, ["tin-scrap"]);
    tap(w, "b");
    assert.equal(w.story.panel, undefined);
});

test("with the laptop plugged in she must find someone who knows electronics: Mazen only points the way, and Sami begins the building", () => {
    const ctx = createContext(() => false);
    const ruin = ruinStep(ctx, () => {});
    ctx.s.phase = "parts";
    ctx.s.laptopFound = true;
    ctx.s.parts = ["keyboard"];
    ctx.s.items = { laptop: 1 };
    assert.match(ruin.quest(), /electronics/i, "she is told to find someone, not who");
    assert.doesNotMatch(ruin.quest(), /Sami/);
    // In her pockets, not shown yet.
    assert.equal(ruin.samiLaptop(), true);
    finish(ctx);
    assert.equal(ctx.s.buildArc, false);
    ctx.s.held = ["laptop"];
    // Mazen looks, says the battery is dead, and points at whoever mends radios.
    assert.equal(ruin.mazenLaptop(), true);
    finish(ctx);
    assert.equal(ctx.s.laptopChecked, true);
    assert.equal(ctx.s.buildArc, false, "Mazen does not start the arc");
    assert.match(ruin.hint(false), /radios/);
    // Sami takes it on.
    assert.equal(ruin.samiLaptop(), true);
    finish(ctx);
    assert.equal(ctx.s.buildArc, true);
    assert.match(ruin.quest(), /Sami/);
    assert.equal(ruin.samiLaptop(), true, "he says it again");
    finish(ctx);
});

test("clearing a pile takes up hours of the day", () => {
    const ctx = createContext(() => false);
    const ruin = ruinStep(ctx, () => {});
    ctx.clock.set(1, 8);
    ruin.workTime(1);
    assert.ok(ctx.clock.hour > 8.5, "most of an hour or more goes while she works");
});

test("the book and the keyboard are drawn as large as the other things in the pockets panel", () => {
    const size = (id) => {
        const r = trimRaster(thingRaster(id));
        return Math.max(r.width, r.height);
    };
    const smallest = Math.min(...["copper-scrap", "tin-scrap", "cardboard", "pencil", "laptop"].map(size));
    for (const id of ["book", "keyboard"]) assert.ok(size(id) >= smallest * 0.7, `${id} is ${size(id)} wide against ${smallest}`);
});
