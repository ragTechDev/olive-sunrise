// Makes the ready-made stages in dev/stages/<chapter>/: a saved game for a moment of the story, played headlessly with real input, so a stage can be opened
// with `?stage=ch1/name` without replaying the day. Run it again (`pnpm stages`) after a change to the story or to what a save holds.
//
// One headless run plays the opening from the camp to the second morning and keeps a stage just before each beat. The stages are written in
// the order they are met, and docs/story/chapters/ch1/stages.md lists them in the same order. The tent opening is played by `?new` (the game
// does not keep itself in the opening).
//
// Before each stage is kept, Nour is walked (with real input) to the room and the tile where its moment happens, facing the person or thing
// that starts it, so opening the stage and pressing A starts the scene. The place is listed for each stage in stages.md, and
// test/saves.test.mjs checks it.
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { createWorld } from "../src/world/index.ts";
import { DOOR_STEP } from "../src/places/index.ts";
import { BOOK_AT } from "../src/story/index.ts";
import {
    advance,
    clearOne,
    copyWithHuda,
    faceAmal,
    faceCardboard,
    faceHuda,
    facePerson,
    facePile,
    faceTile,
    findHome,
    gatherCardboard,
    goTo,
    heard,
    leaveBlue,
    leaveSchool,
    leaveTent,
    pickCardboard,
    play,
    returnPencil,
    settle,
    speakTo,
    stepOut,
    takePencil,
    tap,
    tileOf,
    toHuda,
    toStation,
    turn,
    walk
} from "../test/helpers.mjs";

const CHAPTER = "ch1";
const out = new URL(`../dev/stages/${CHAPTER}/`, import.meta.url);
mkdirSync(out, { recursive: true });

const w = createWorld();

/**
 * Keeps the game as it is, after a moment for anything flying or fading to land. `met` is everyone outside the opening who has spoken to
 * her by now: the run fails if anyone else has (a stroller who answered an A meant for something else on the way).
 */
const stage = (name, met) => {
    settle(w);
    let text = w.save();
    for (let i = 0; i < 30 && !text; i += 1) {
        advance(w, 10);
        text = w.save();
    }
    if (!text) throw new Error(`not a quiet moment to keep the game at the stage "${name}"`);
    const since = [...heard(w)].filter((id) => !opening.has(id)).sort();
    assert.deepEqual(since, [...met].sort(), `${name}: who has spoken to her by now`);
    writeFileSync(new URL(`${name}.json`, out), `${JSON.stringify(JSON.parse(text), null, 2)}\n`);
    console.log(`wrote dev/stages/${CHAPTER}/${name}.json`);
};

/** Tries a walk again after a moment if a neighbour strolls across the only way (the helpers give up at once). */
const patiently = (go) => {
    for (let i = 0; ; i += 1) {
        try {
            return go();
        } catch (error) {
            if (i >= 10) throw error;
            advance(w, 60);
        }
    }
};

/** Out of the tent, in the camp, her errand ahead: nobody has been spoken to yet. */
leaveTent(w);
/** Who has spoken by the end of the tent opening (the family, Nour): everyone a stage's `met` leaves out. */
const opening = heard(w);
stepOut(w);
stage("camp", []);

/** In the blue tent, in front of Huda, before she has said a word. */
faceHuda(w);
stage("huda", []);

/** Huda has asked for the kettle to be taken to Yousef; Nour is in the camp, carrying it, in front of him. */
tap(w, "a");
play(w);
leaveBlue(w);
facePerson(w, "yousef");
stage("kettle", ["huda"]);

/** The kettle is with Yousef, Sami has given her his radio's battery, and the solar station is across the camp. */
speakTo(w, "yousef");
speakTo(w, "sami");
stage("battery", ["huda", "yousef", "sami"]);

/** At Mazen's solar station, the battery in her hands, in front of him. */
toStation(w);
facePerson(w, "mazen");
stage("station", ["huda", "yousef", "sami"]);

/** The battery is on the station and her phone is back; Huda cannot give her own map away; Nour faces the first piece of cardboard. */
speakTo(w, "mazen");
toStation(w);
toHuda(w);
leaveBlue(w);
faceCardboard(w, 0);
stage("cardboard", ["huda", "yousef", "sami", "mazen"]);
pickCardboard(w, 0);

/** The cardboard is in her bag; she is in the classroom tent in front of Amal, whose pencil it is to lend. */
gatherCardboard(w);
patiently(() => faceAmal(w));
stage("pencil", ["huda", "yousef", "sami", "mazen"]);

/** The cardboard and the pencil are in her hands, and she is in the blue tent in front of Huda, who is waiting to sit down and copy the map. */
takePencil(w);
leaveSchool(w);
patiently(() => faceHuda(w));
stage("copy-map", ["huda", "yousef", "sami", "mazen", "amal"]);

/** She has the map in her hands and has returned the pencil to Amal; the map icon is ready to click. */
copyWithHuda(w);
patiently(() => returnPencil(w));
stage("map", ["huda", "yousef", "sami", "mazen", "amal"]);

/** Nour has just arrived in Fig Lane, with the map and the favours behind her, the pencil back with Amal, and the lane ahead. */
tap(w, "start");
tap(w, "left");
tap(w, "a");
advance(w, 3);
settle(w);
play(w);
advance(w, 120);
stage("fig-lane", ["huda", "yousef", "sami", "mazen", "amal"]);

/** She knows the house is hers: the rubble is hers to clear and the book is under it. She faces the first of her piles. */
findHome(w);
facePile(w);
stage("house-found", ["huda", "yousef", "sami", "mazen", "amal"]);

/** One pile of rubble from the book, and she faces it. */
for (let i = 0; i < BOOK_AT - 1; i += 1) {
    clearOne(w);
    play(w);
    tap(w, "b");
}
facePile(w);
stage("before-book", ["huda", "yousef", "sami", "mazen", "amal"]);

/** The book is read, Salma has come out of the yellow door and gone back in, and the laptop is on its way: she is on the step of her door, which is clear, facing it. */
clearOne(w);
play(w, 1);
goTo(w, DOOR_STEP.x, DOOR_STEP.y);
turn(w, "up"); // facing her door
stage("after-salma", ["huda", "yousef", "sami", "mazen", "amal", "salma"]);

/** Back in the camp by the map, with the laptop's first scrap still in her bag. */
tap(w, "start");
w.story.markCamp();
advance(w, 3);
settle(w);
for (let i = 0; i < 6 && w.story.held.length > 0; i += 1) {
    tap(w, "b"); // what she found is kept in her pockets
    play(w);
}

/** Talks to a neighbour, who may have strolled on by the time she gets there, and reads it through (choosing `picks[n]` at the nth choice). */
const chat = (id, picks = []) => {
    for (let tries = 0; tries < 12; tries += 1) {
        const p = w.people().find((q) => q.id === id);
        const [px, py] = tileOf(p);
        faceTile(w, px, py, 1);
        tap(w, "a");
        if (!w.story.busy) continue;
        if (w.story.dialogue.line?.speaker !== id) {
            play(w);
            continue;
        }
        let n = 0;
        for (let i = 0; i < 2000 && w.story.busy; i += 1) {
            const d = w.story.dialogue;
            if (d.complete && d.line?.choices) {
                for (let k = 0; k < (picks[n] ?? 0); k += 1) tap(w, "down");
                n += 1;
            }
            tap(w, "a");
        }
        advance(w, 3);
        return;
    }
    throw new Error(`${id} does not answer`);
};

/** The shelter's give-out has just opened (13:00): Dalia is at the table, the queue is out of the tents and Nour has noticed and stands in front of her. Nothing is taken yet. */
w.story.clock.set(w.story.clock.day, 13.2);
advance(w, 4);
play(w);
patiently(() => facePerson(w, "dalia"));
stage("aid-open", ["huda", "yousef", "sami", "mazen", "amal", "salma"]);

/** She has eaten the bowl and the family's bag is in her hands. */
patiently(() => chat("dalia"));
advance(w, 200);
play(w);
stage("give-out", ["huda", "yousef", "sami", "mazen", "amal", "salma", "dalia"]);

/**
 * Hands the family's bag over in the tent, the way her mother takes it (`story.deliver`), with Nour standing by the door. It is not done by
 * talking to her mother: the father stands in front of her, and a talk from beside or behind her ends with the pot laid on the only way out.
 */
const giveBag = () => {
    patiently(() => {
        advance(w, 90);
        goTo(w, 6, 8);
        walk(w, "up", 24);
    });
    for (let i = 0; i < 200 && (w.place() !== "tent" || w.transitioning()); i += 1) advance(w);
    assert.ok(w.story.deliver(), "her mother takes the bag");
    play(w);
};
/** The afternoon is Mazen's: copper to sell, then his heart event from 16:00 (the sale is done here, the bag still in her hands, and the phone left to charge on his station). */
patiently(() => toStation(w));
patiently(() => chat("mazen", [0]));
faceTile(w, 11, 18, 2);
tap(w, "a"); // she leaves her phone charging on his station for the evening
play(w);
w.story.clock.set(w.story.clock.day, 16.5);
advance(w, 2);
patiently(() => facePerson(w, "mazen"));
stage("mazen-dusk", ["huda", "yousef", "sami", "mazen", "amal", "salma", "dalia"]);

/** Mazen has taught her to read a battery; her phone is charging on his station and it is almost sunset: the light is about to go. */
patiently(() => chat("mazen", [1]));
w.story.clock.set(w.story.clock.day, 18.7);
advance(w, 300);
play(w);
stage("light-going", ["huda", "yousef", "sami", "mazen", "amal", "salma", "dalia"]);

/** The light has gone and she has thought of home; in the family tent she faces her mattress, where the go-to-bed question is asked. */
w.story.clock.set(w.story.clock.day, 19);
advance(w, 2);
play(w);
giveBag();
goTo(w, 6, 3);
walk(w, "right", 8); // up against her mattress, facing it
stage("bedtime", ["huda", "yousef", "sami", "mazen", "amal", "salma", "dalia"]);

/** She says Yes to going to bed: the morning of the second day, and her mother's bread. */
tap(w, "a");
for (let i = 0; i < 3000 && w.story.clock.day === 1; i += 1) {
    advance(w);
    if (w.story.busy && w.story.dialogue.complete) tap(w, "a");
}
advance(w, 200);
play(w);
stage("day2-morning", ["huda", "yousef", "sami", "mazen", "amal", "salma", "dalia"]);
