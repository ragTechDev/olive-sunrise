// The opening, the family tent: the opening, the pamphlet and the family. Plays the real world headlessly (`pnpm test`).
import assert from "node:assert/strict";
import test from "node:test";
import { createWorld } from "../src/world/index.ts";
import { lineOf } from "../src/render/draw.ts";
import { dialogueView } from "../src/ui/view.ts";
import { sunAt } from "../src/render/sun.ts";
import { openingShot, panLegs, panZoom } from "../src/chapters/ch1/opening/tent/choreography.ts";
import { OPENING_HOLD, OPENING_PAN, OPENING_SIDE, OPENING_ZOOM } from "../src/chapters/ch1/opening/tent/rules.ts";
import { PAMPHLET } from "../src/chapters/ch1/opening/tent/text.ts";
import { TILE, advance, tap, rubbleBlocks, open, walk, goTo, faceTile, talk, takeNewspaper, leaveTent, outside } from "./helpers.mjs";

/** A press of A without letting a fade finish, so the frames after it can be watched. */
const pressA = (w) => {
    w.game.input.press("a");
    advance(w);
    w.game.input.release("a");
    advance(w);
};

test("the day opens in the family tent, with the family talking, and nothing to do yet", () => {
    const w = createWorld();
    assert.equal(w.place(), "tent");
    assert.equal(w.story.phase, "tent");
    // The player gets a few quiet seconds to look at the tent before anyone speaks.
    assert.equal(w.story.busy, false);
    advance(w, 60);
    assert.equal(w.story.busy, false, "still quiet a second in");
    for (let i = 0; i < 3000 && !w.story.busy; i += 1) advance(w);
    assert.equal(w.story.busy, true);
    assert.equal(w.story.quest, "");
    const speakers = new Set();
    for (let i = 0; i < 2000 && w.story.busy; i += 1) {
        speakers.add(w.story.dialogue.line?.speaker);
        tap(w, "a");
    }
    assert.ok(!speakers.has("father"), "the father has not spoken: he is still outside");
    assert.equal(w.story.fatherEntering, true);
    assert.equal(w.story.busy, false);
    advance(w, 300);
    for (let i = 0; i < 2000 && w.story.busy; i += 1) {
        speakers.add(w.story.dialogue.line?.speaker);
        tap(w, "a");
    }
    for (const who of ["lina", "mother", "father"]) assert.ok(speakers.has(who), who);
    assert.equal(w.story.newspaperWith, "mother", "the father gave it to her mother");
    assert.equal(w.story.pamphletOpen, false, "it does not open until Nour has taken it");
    takeNewspaper(w);
    assert.equal(w.story.pamphletOpen, true, "the pamphlet opens after Nour takes it from her mother");
    assert.equal(w.story.phase, "tent");
    tap(w, "a");
    // The last words, then the bread flies across and she eats it before she sets out.
    for (let i = 0; i < 4000 && w.story.phase !== "errand"; i += 1) {
        if (w.story.busy) tap(w, "a");
        else advance(w);
    }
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
    for (let i = 0; i < 3000 && !w.story.busy; i += 1) advance(w);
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
    assert.equal(w.story.dialogue.line.speaker, "lina");
});

test("Nour cannot walk through Rana sitting on the rug", () => {
    const w = createWorld();
    leaveTent(w);
    goTo(w, 5, 4);
    walk(w, "up", 4 * TILE);
    const rana = w.people().find((p) => p.id === "sister");
    assert.ok(w.hero.y + 12 >= rana.y + 22 - 1, `stopped below Rana, not on her (y = ${w.hero.y})`);
});

test("the day opens with a pan over the camp and a zoom into the tent, and only A skips it", () => {
    // Moving or pressing other buttons does not skip it.
    for (const action of ["b", "start", "left"]) {
        const w = createWorld();
        advance(w, 30);
        assert.equal(w.story.busy, false, "quiet at first");
        const [x, y] = [w.hero.x, w.hero.y];
        w.game.input.press(action);
        advance(w, 20);
        w.game.input.release(action);
        advance(w, 2);
        assert.equal(w.story.busy, false, `${action} does not skip the opening`);
        assert.deepEqual([w.hero.x, w.hero.y], [x, y], "Nour waits while the shot plays");
    }
    // The shot runs its course: pan, zoom, then a few quiet seconds in the tent before the first words.
    const w = createWorld();
    assert.equal(w.story.openingTime, 0);
    advance(w, Math.round((OPENING_PAN + OPENING_ZOOM) * 60) - 30);
    assert.equal(w.story.busy, false);
    advance(w, 60 * OPENING_HOLD - 30);
    assert.equal(w.story.busy, false, "the tent is shown for a moment before anyone speaks");
    advance(w, 120);
    assert.equal(w.story.busy, true);
    assert.equal(w.story.openingTime, undefined);
    // A skips it at once, and the first words begin.
    const v = createWorld();
    advance(v, 30);
    v.game.input.press("a");
    advance(v, 2);
    v.game.input.release("a");
    advance(v, 2);
    assert.equal(v.story.busy, true, "A skips the opening");
    v.story.skipOpening();
    assert.equal(v.story.busy, true, "skipping again changes nothing");
});

test("the opening shot pans, zooms and fades, then rests in the tent", () => {
    const camp = { width: 384, height: 256 };
    const view = { width: 160, height: 144 };
    const focus = { x: 96, y: 96 };
    const at = (t) => openingShot(t, camp, focus, view);
    assert.equal(at(0).place, "camp");
    assert.equal(at(0).dark, 1, "it comes up out of the dark");
    assert.ok(at(OPENING_PAN / 2).x !== at(1).x, "the camera moves over the camp");
    assert.equal(at(OPENING_PAN - 0.01).zoom, 1);
    assert.ok(at(OPENING_PAN + OPENING_ZOOM - 0.01).zoom > 2, "zoomed in on the tent");
    assert.equal(at(OPENING_PAN + OPENING_ZOOM + 0.1).place, "tent");
    assert.equal(at(OPENING_PAN + OPENING_ZOOM + 5).dark, 0);
    // On a window bigger than the camp the pan is magnified so there is still something to pan over.
    assert.ok(openingShot(1, camp, focus, { width: 480, height: 270 }).zoom > 1);
});

test("the opening pans slowly down the shore side of the camp, fades, pans down the other side, fades, then zooms into Nour's tent, on a phone-sized view too", () => {
    const camp = { width: 384, height: 256 };
    const focus = { x: 104, y: 96 };
    const phone = { width: 160, height: 144 };
    assert.equal(OPENING_SIDE, 8, "eight slow seconds for each side");
    const [shore, away] = panLegs(camp, phone);
    const inside = (x) => x - phone.width / 2 >= 0 && x + phone.width / 2 <= camp.width;
    assert.ok(shore.from.x > camp.width / 2 && inside(shore.from.x), "the first pan is on the right, by the shore");
    assert.ok(shore.from.x + phone.width / 2 < camp.width, "a little in from the edge, on the more interesting ground");
    assert.ok(away.from.x < camp.width / 2 && inside(away.from.x), "the second is on the left");
    assert.ok(away.from.x - phone.width / 2 > 0, "also in from its edge");
    for (const leg of [shore, away]) {
        assert.ok(leg.from.y - phone.height / 2 > 0, "starting a little below the top");
        assert.ok(leg.to.y > leg.from.y, "going down");
        assert.ok(leg.to.y + phone.height / 2 < camp.height, "but only part of the way: just enough, not all of it");
    }
    const at = (t) => openingShot(t, camp, focus, phone);
    // Each pan comes up out of the dark and goes back into it; between them there is a fade out and a fade in.
    assert.equal(at(0).dark, 1);
    assert.equal(at(OPENING_SIDE / 2).dark, 0);
    assert.equal(at(OPENING_SIDE - 0.01).dark > 0.95, true, "the first pan fades out");
    assert.equal(at(OPENING_SIDE).dark, 1, "and the second fades in");
    assert.equal(at(OPENING_SIDE * 1.5).dark, 0);
    assert.ok(at(OPENING_PAN - 0.01).dark > 0.95, "the second fades out before the zoom");
    assert.equal(at(OPENING_PAN).x, focus.x, "the zoom is on Nour's tent");
    assert.equal(at(OPENING_PAN).dark, 1, "and comes up out of the dark");
    // Whole-number magnification, so the pixels do not shimmer.
    for (const view of [phone, { width: 480, height: 270 }, { width: 640, height: 360 }]) assert.equal(panZoom(camp, view) % 1, 0);
    // Within each pan the pace is slow and smooth: no frame moves the picture more than a pixel or so.
    for (const [from, to] of [
        [0, OPENING_SIDE],
        [OPENING_SIDE, OPENING_PAN]
    ]) {
        let last = at(from);
        for (let i = 1; i < (to - from) * 60; i += 1) {
            const next = at(from + i / 60);
            assert.ok(Math.hypot(next.x - last.x, next.y - last.y) < 1.5, `frame ${i} moves smoothly`);
            last = next;
        }
    }
});

test("the day's clock runs from sunrise through the evening and holds in the dark until Nour sleeps", () => {
    const w = createWorld();
    assert.equal(w.story.clock.hour, 6);
    advance(w, 60 * 60);
    assert.ok(w.story.clock.hour > 6, "time passes");
    for (let i = 0; i < 150; i += 1) advance(w, 600);
    assert.ok(w.story.clock.hour >= 21 && w.story.clock.hour < 21.1, "it holds in the dark, at nine");
    assert.equal(w.story.clock.day, 1, "no new day begins by itself");
    assert.equal(w.story.night, true);
});

test("at sunset Nour thinks it is time to head back, in a box with her face; and in the dark every action is turned down in her own words", () => {
    const w = createWorld();
    outside(w);
    w.story.clock.set(1, 19);
    advance(w, 3);
    assert.equal(w.story.busy, true, "the dusk thought");
    assert.equal(w.story.dialogue.line.speaker, "nour");
    assert.equal(w.story.nourEmote, undefined, "words, not a mark");
    assert.equal(dialogueView(w.story).active, true, "her own box, alone");
    assert.match(w.story.dialogue.line.text, /head home|light is going/);
    talk(w);
    advance(w, 3);
    assert.equal(w.story.busy, false, "said once");
    assert.equal(w.story.night, false, "it is dusk, not yet dark: she can still work");
    // Wholly dark: A turns down talking to a neighbour, in a different mark each time.
    w.story.clock.set(1, 21);
    advance(w, 2);
    assert.equal(w.story.night, true);
    // By now every neighbour has gone home to their tent: nobody is left on the street.
    assert.equal(w.people().length, 0, "everyone is in their tent");
    const said = [];
    for (let i = 0; i < 2; i += 1) {
        tap(w, "a");
        assert.equal(w.story.busy, true);
        assert.equal(w.story.dialogue.line.speaker, "nour", "Nour answers, not the neighbour");
        assert.ok(w.story.nourEmote, "a mark over her head");
        said.push(w.story.nourEmote);
        talk(w);
    }
    assert.notEqual(said[0], said[1], "a different mark each time");
});

/** Home to the family tent after dark, facing her own mattress. */
const toMattress = (w) => {
    outside(w);
    w.story.clock.set(1, 21);
    advance(w, 2);
    talk(w); // the dusk thought
    assert.equal(w.place(), "camp");
    advance(w, 90); // a neighbour who was standing where she came out has time to step aside
    walk(w, "up", 24); // the door of the family tent
    for (let i = 0; i < 200 && (w.place() !== "tent" || w.transitioning()); i += 1) advance(w);
    assert.equal(w.place(), "tent");
    goTo(w, 6, 3);
    walk(w, "right", 8); // facing her own mattress
};

test("at night she goes home and uses the mattress: a go-to-bed question, and Yes starts the next morning with everything kept; before sunset it says it is early", () => {
    const w = createWorld();
    toMattress(w);
    assert.equal(w.story.clock.day, 1, "she does not sleep by herself: the mattress is hers to use");
    tap(w, "a");
    assert.equal(w.story.busy, true, "the question is asked");
    assert.deepEqual(
        w.story.dialogue.line.choices.map((c) => c.label),
        ["Yes, go to bed.", "Not yet."],
        "Yes and No, from the words file"
    );
    let spoken = 0;
    for (let i = 0; i < 1500 && w.story.clock.day === 1; i += 1) {
        advance(w);
        if (w.story.busy && w.story.dialogue.complete) {
            spoken += 1;
            talk(w); // A takes the first choice: Yes
        }
    }
    assert.equal(spoken, 1, "only the question: no supper dialogue before bed");
    assert.equal(w.story.eating, false, "and no food before she sleeps");
    for (let i = 0; i < 200 && w.transitioning(); i += 1) advance(w);
    assert.equal(w.place(), "tent");
    assert.equal(w.story.clock.day, 2, "a new day");
    assert.equal(w.story.clock.hour < 7, true, "at sunrise");
    assert.equal(w.story.night, false);
    assert.equal(w.story.phase, "errand", "what she had done is kept");
});

test("No closes the go-to-bed question and she is free to play on", () => {
    const w = createWorld();
    toMattress(w);
    tap(w, "a");
    assert.equal(w.story.busy, true);
    talk(w, 1); // the second choice: No
    assert.equal(w.story.busy, false, "the box has closed");
    assert.equal(w.story.bedtime, false, "she did not lie down");
    assert.equal(w.story.clock.day, 1);
    const at = [w.hero.x, w.hero.y];
    walk(w, "left", 8);
    assert.notDeepEqual([w.hero.x, w.hero.y], at, "she can still walk");
    advance(w, 300);
    assert.equal(w.story.clock.day, 1, "and the night does not take her");
});

test("at wake-up she already holds the bread and eats it with no dialogue: her stamina refills then, not at sleep", () => {
    const w = createWorld();
    toMattress(w);
    tap(w, "a");
    let before;
    let ate = false;
    let spoke = false;
    for (let i = 0; i < 4000 && !(w.story.clock.day === 2 && ate && !w.story.eating); i += 1) {
        advance(w);
        const morning = w.story.clock.day === 2;
        if (!morning) before = w.story.stamina; // the last she had before the night
        if (morning && w.story.busy) spoke = true;
        if (w.story.eating) ate = true;
        if (w.story.busy && w.story.dialogue.complete) pressA(w); // the go-to-bed question: Yes, frame by frame so the eating is seen
    }
    assert.equal(w.story.clock.day, 2);
    assert.ok(before < 80, `the night alone does not feed her (had ${before})`);
    assert.ok(ate, "the eating animation plays at wake-up");
    assert.equal(spoke, false, "no one speaks in the morning");
    assert.ok(w.story.stamina >= 80, "and her stamina is refilled");
    advance(w, 60);
    assert.equal(w.story.busy, false, "no dialogue follows");
});

test("lying down in the middle of the day is turned down: it is too early to sleep", () => {
    const w = createWorld();
    outside(w);
    advance(w, 90);
    walk(w, "up", 24);
    for (let i = 0; i < 200 && (w.place() !== "tent" || w.transitioning()); i += 1) advance(w);
    goTo(w, 6, 3);
    walk(w, "right", 8); // facing her own mattress
    tap(w, "a");
    assert.equal(w.story.busy, true);
    assert.match(w.story.dialogue.line.text, /too early/);
    talk(w);
    assert.equal(w.story.clock.day, 1);
});

test("the sun rises in the east, stands highest and due south at midday, sets in the west, and casts nothing after sunset", () => {
    const morning = sunAt(7);
    const noon = sunAt(12.5);
    const evening = sunAt(18);
    assert.ok(morning.light.azimuth < 150, "rising in the east, a little south of it");
    assert.ok(Math.abs(noon.light.azimuth - 180) <= 10, "due south at midday");
    assert.ok(evening.light.azimuth > 210, "setting in the west, a little south of it");
    assert.ok(noon.light.elevation > morning.light.elevation && noon.light.elevation > evening.light.elevation, "highest at midday");
    assert.equal(morning.up && noon.up && evening.up, true);
    assert.equal(sunAt(19).up, false, "after sunset there is no sun");
    assert.equal(sunAt(22).up, false);
    assert.equal(sunAt(22).light.azimuth > 225, true, "the light stays where it set");
});

test("the low sun never lays shadows flat along the ground: it is never due east or west and never lower than a lowish angle", () => {
    for (let hour = 6; hour <= 19; hour += 0.25) {
        const { azimuth, elevation } = sunAt(hour).light;
        assert.ok(azimuth >= 100 && azimuth <= 260, `${hour}: azimuth ${azimuth}`);
        assert.ok(elevation >= 25, `${hour}: elevation ${elevation}`);
    }
});

test("her mother passes her bread, Nour eats it by herself, and she straightens so she learns what food does", () => {
    const w = createWorld();
    assert.equal(w.story.stamina, 20, "a fifth of her strength");
    assert.equal(w.story.body.tiredness, "worn", "she starts the day hungry, and stoops with it: there is no meter to show it");
    let ateStooped = false;
    leaveTent(w, () => {
        if (w.story.eating && w.story.stamina === 20 && w.story.body.tiredness === "worn") ateStooped = true;
    });
    assert.equal(ateStooped, true, "she is still stooped as she begins to eat");
    assert.equal(w.story.stamina, 65, "and she fills to 65%: there is little food, and nobody here is ever quite full");
    assert.equal(w.story.body.tiredness, "fine", "she stands straight again");
    assert.equal(w.story.eating, false);
    assert.equal(w.story.phase, "errand");
});

test("while she eats she stays where she is, and her strength rises a little at a time", () => {
    const w = createWorld();
    const seen = [];
    let at;
    leaveTent(w, () => {
        if (!w.story.eating) return;
        at ??= [w.hero.x, w.hero.y];
        seen.push(w.story.stamina);
        w.game.input.press("right"); // she cannot be walked off while she eats
        assert.deepEqual([w.hero.x, w.hero.y], at, "she stays put");
    });
    w.game.input.release("right");
    assert.ok(seen.length > 20, "it takes a few seconds");
    assert.ok(
        seen.every((v, i) => i === 0 || v >= seen[i - 1]),
        "her stamina only rises"
    );
    assert.ok(new Set(seen).size > 3, "a little at a time, not all at once");
});

test("Rana, sitting on the rug, can be spoken to from below, from the left and from behind, and Nour never stands over her picture", () => {
    for (const side of ["below", "left", "behind"]) {
        const w = createWorld();
        leaveTent(w);
        const rana = w.people().find((p) => p.id === "sister");
        const seat = { x: rana.x + 16, y: rana.y + 22 };
        if (side === "below") {
            goTo(w, 5, 4);
            walk(w, "up", 12);
        } else if (side === "left") {
            goTo(w, 4, 4);
            walk(w, "up", 14);
            walk(w, "right", 24);
        } else {
            goTo(w, 5, 3);
            walk(w, "down", 12);
        }
        // Nour's picture is 16 wide on her tile and Rana's is 16 wide round her seat: they must not overlap sideways while level with each other.
        const level = w.hero.y + 16 > seat.y - 6 && w.hero.y + 12 < seat.y;
        if (level) assert.ok(w.hero.x + 16 <= seat.x - 8 || w.hero.x >= seat.x + 8, `${side}: Nour is not on top of her (x = ${w.hero.x})`);
        // Drawn back to front by the line each stands on: behind her, Nour is drawn first, and below her, after.
        const line = lineOf({
            y: rana.y,
            def: w.mobs?.find?.((m) => m.def.id === "sister")?.def ?? { rest: { y: 22 }, look: { bodyPose: "sitFloor" } }
        });
        if (side === "behind") assert.ok(w.hero.y + 16 < line, `behind: Nour (${w.hero.y + 16}) is drawn before Rana (${line})`);
        if (side === "below") assert.ok(w.hero.y + 16 > line, `below: Nour (${w.hero.y + 16}) is drawn after Rana (${line})`);
        tap(w, "a");
        assert.equal(w.story.busy, true, `${side}: Rana answers`);
        assert.equal(w.story.dialogue.line.speaker, "sister");
    }
});
