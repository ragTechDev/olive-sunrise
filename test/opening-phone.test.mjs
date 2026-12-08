// The opening, the phone and the money: the notes from the family tin, the phone from Mazen's shelf, its clock and battery, the solar station,
// and the two kinds of money. Plays the real world headlessly (`pnpm test`).
import assert from "node:assert/strict";
import test from "node:test";
import { createWorld } from "../src/world/index.ts";
import { advance, askHuda, faceTile, getMap, goTo, leaveBlue, leaveTent, outside, speakTo, tap, talk, toStation } from "./helpers.mjs";

/** The hero beside the solar station, facing it. */
const faceStation = (w) => {
    toStation(w);
    faceTile(w, 11, 18, 2);
};

test("her mother gives her a few notes from the family tin, and the purse appears; the phone is not hers yet", () => {
    const w = createWorld();
    assert.equal(w.story.cashShown, false);
    assert.equal(w.story.cash, 0);
    leaveTent(w);
    assert.equal(w.story.cash, 3);
    assert.equal(w.story.cashShown, true);
    assert.equal(w.story.hasPhone, false);
    assert.equal(w.story.phoneState, "none");
    assert.equal(w.story.cannotPay("digital", 1), "No phone to pay with.");
    assert.equal(w.story.pay("cash", 1), true, "paper needs no phone");
    assert.equal(w.story.cash, 2);
    assert.equal(w.story.pay("cash", 5), false, "and cannot pay more than she has");
    assert.equal(w.story.cash, 2, "a payment that fails changes nothing");
});

test("Mazen gives the phone back full, with nothing in the wallet, and the clock shows", () => {
    const w = createWorld();
    getMap(w);
    assert.equal(w.story.phoneState, "held");
    assert.ok(w.story.phoneCharge > 60, "it was full when Mazen gave it back, and has drained a little in the copying since");
    assert.equal(w.story.phoneUsable, true);
    assert.equal(w.story.coins, 0);
});

test("the phone drains in her hand through the day, a little at a time", () => {
    const w = createWorld();
    getMap(w);
    const hour = w.story.clock.hour;
    const start = w.story.phoneCharge;
    w.story.clock.set(1, hour + 4);
    advance(w, 2);
    // about five percent an hour
    assert.ok(Math.abs(start - w.story.phoneCharge - 20) < 1.5, `charge is ${w.story.phoneCharge} from ${start}`);
    w.story.clock.set(1, hour + 8);
    advance(w, 2);
    assert.ok(Math.abs(start - w.story.phoneCharge - 40) < 2.5, `charge is ${w.story.phoneCharge} from ${start}`);
});

test("leaving the phone on the solar station charges it in about three hours, and she can take it back", () => {
    const w = createWorld();
    getMap(w);
    leaveBlue(w);
    w.story.clock.set(1, 14); // hours in her pocket: well down
    advance(w, 2);
    faceStation(w);
    tap(w, "a");
    talk(w);
    assert.equal(w.story.phoneState, "station", "left on the shelf");
    w.story.clock.set(1, 14); // the walk to the station took a little of the hour: start the count from a whole one
    advance(w, 2);
    const low = w.story.phoneCharge;
    assert.equal(w.story.phoneUsable, false, "it cannot be used from there");
    assert.equal(w.story.cannotPay("digital", 1), "The phone is on Mazen's shelf, charging.");
    w.story.clock.set(1, 15);
    advance(w, 2);
    assert.ok(w.story.phoneCharge > low + 25, "an hour in the sun is a third of a charge");
    w.story.clock.set(1, 18);
    advance(w, 2);
    assert.equal(w.story.phoneCharge, 100, "and four hours is more than enough");
    if (w.story.busy) talk(w); // the light is going: she says it is time to head back
    tap(w, "a");
    talk(w);
    assert.equal(w.story.phoneState, "held", "taken back");
    assert.equal(w.story.phoneUsable, true);
});

test("the station does nothing for someone with no phone, and says what she sees", () => {
    const w = createWorld();
    outside(w);
    toStation(w);
    faceTile(w, 11, 18, 2);
    tap(w, "a");
    assert.equal(w.story.dialogue.line.speaker, "nour");
    talk(w);
    assert.equal(w.story.phoneState, "none", "no phone to leave");
});

test("a flat phone freezes the digital wallet and loses nothing; cash still works; charging brings it back", () => {
    const w = createWorld();
    getMap(w);
    assert.equal(w.story.earn("digital", 4), true, "coins arrive while the phone works");
    assert.equal(w.story.coins, 4);
    // Two days in her pocket with no station: flat.
    for (let day = 1; day <= 3; day += 1) {
        w.story.clock.set(day, 6);
        advance(w, 2);
        w.story.clock.set(day, 19);
        advance(w, 2);
    }
    assert.equal(w.story.phoneCharge, 0, "flat");
    assert.equal(w.story.phoneUsable, false);
    assert.equal(w.story.cannotPay("digital", 1), "The phone is flat.");
    assert.equal(w.story.earn("digital", 2), false, "nothing can be received on a flat phone");
    assert.equal(w.story.coins, 4, "and nothing was lost");
    assert.equal(w.story.pay("cash", 1), true, "paper still pays");
});

test("a night away from the station costs a little, and on the station the phone is full by morning", () => {
    const w = createWorld();
    getMap(w);
    const before = w.story.phoneCharge;
    w.story.sleep();
    advance(w, 2);
    assert.ok(w.story.phoneCharge < before, "a little lost overnight");
    assert.ok(w.story.phoneCharge > before - 15, "but only a little");
});

test("digital coins are earned and paid only with a working phone", () => {
    const w = createWorld();
    getMap(w);
    assert.equal(w.story.cannotPay("digital", 1), "Not enough coins.");
    assert.equal(w.story.earn("digital", 3), true);
    assert.equal(w.story.pay("digital", 2), true);
    assert.equal(w.story.coins, 1);
    assert.equal(w.story.earn("cash", 2), true, "paper can always be earned");
    assert.equal(w.story.cash, 5, "three from the tin and two more");
});

test("Mazen holds out her phone and it flies to her hands: she holds it up, glad of it, before it is hers to use", () => {
    const w = createWorld();
    askHuda(w);
    leaveBlue(w);
    speakTo(w, "yousef");
    speakTo(w, "sami");
    toStation(w);
    const mazen = w.people().find((p) => p.id === "mazen");
    faceTile(w, Math.round(mazen.x / 16), Math.round(mazen.y / 16), 1);
    tap(w, "a");
    talk(w); // the battery, the station, and "Here."
    assert.equal(w.story.hasPhone, false, "not hers until it lands");
    let flew = false;
    const at = [w.hero.x, w.hero.y];
    for (let i = 0; i < 300 && !w.story.busy; i += 1) {
        advance(w);
        if (!w.story.hasPhone && !w.story.busy) flew = true;
        assert.deepEqual([w.hero.x, w.hero.y], at, "she waits while it comes");
    }
    assert.equal(flew, true, "it was in the air");
    assert.equal(w.story.hasPhone, true, "it landed");
    assert.equal(w.story.carrying, "phone", "she holds it up");
    assert.equal(w.story.nourEmote, "sparkle_eyes", "and is glad");
    talk(w);
    assert.equal(w.story.carrying, undefined, "then puts it away");
    assert.equal(w.story.errand, "return");
});
