// Makes the ready-made stages in dev/stages/<chapter>/: a saved game for a moment of the story, played headlessly with real input, so a stage can be opened
// with `?stage=ch1/name` without replaying the day. Run it again (`pnpm stages`) after a change to the story or to what a save holds.
//
// One headless run plays the opening from the camp to the end of Salma's visit and keeps a stage just before each beat. The stages are written in
// the order they are met, and docs/story/chapters/ch1/stages.md lists them in the same order. The tent opening is played by `?new` (the game
// does not keep itself in the opening).
import { mkdirSync, writeFileSync } from "node:fs";
import { createWorld } from "../src/world/index.ts";
import { BOOK_AT } from "../src/story/index.ts";
import {
    advance,
    askHuda,
    backToHudaAndCopy,
    clearOne,
    faceTile,
    findHome,
    gatherCardboard,
    getPencil,
    goTo,
    leaveBlue,
    outside,
    play,
    returnPencil,
    settle,
    speakTo,
    tap,
    toHuda,
    toStation,
    walk
} from "../test/helpers.mjs";

const CHAPTER = "ch1";
const out = new URL(`../dev/stages/${CHAPTER}/`, import.meta.url);
mkdirSync(out, { recursive: true });

const w = createWorld();

/** Keeps the game as it is, after a moment for anything flying or fading to land. */
const stage = (name) => {
    settle(w);
    let text = w.save();
    for (let i = 0; i < 30 && !text; i += 1) {
        advance(w, 10);
        text = w.save();
    }
    if (!text) throw new Error(`not a quiet moment to keep the game at the stage "${name}"`);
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
outside(w);
stage("camp");

/** In the blue tent, in front of Huda, before she has said a word. */
goTo(w, 14, 12);
walk(w, "up", 24);
stage("huda");

/** Huda has asked for the kettle to be taken to Yousef; Nour is in the camp, carrying it. */
faceTile(w, 3, 3, 1);
tap(w, "a");
play(w);
leaveBlue(w);
stage("kettle");

/** The kettle is with Yousef, Sami has given her his radio's battery, and the solar station is across the camp. */
speakTo(w, "yousef");
speakTo(w, "sami");
stage("battery");

/** On the open ground in front of Mazen's station, the battery in her hands. */
toStation(w);
stage("station");

/** The battery is on the station and her phone is back; she goes to Huda, who cannot give her own map away. */
speakTo(w, "mazen");
toStation(w);
toHuda(w);
leaveBlue(w);
stage("cardboard");

/** The cardboard is in her bag; the pencil is Amal's to lend. */
gatherCardboard(w);
stage("pencil");

/** The cardboard and the pencil are in her hands, and Huda is waiting to sit down and copy the map. */
patiently(() => getPencil(w));
stage("copy-map");

/** She has the map in her hands and has returned the pencil to Amal; the map icon is ready to click. */
patiently(() => backToHudaAndCopy(w));
patiently(() => returnPencil(w));
stage("map");

/** Nour has just arrived in Fig Lane, with the map and the favours behind her, the pencil back with Amal, and the lane ahead. */
tap(w, "start");
tap(w, "left");
tap(w, "a");
advance(w, 3);
settle(w);
play(w);
advance(w, 120);
stage("fig-lane");

/** She knows the house is hers: the rubble is hers to clear and the book is under it. */
findHome(w);
stage("house-found");

/** One pile of rubble from the book. */
for (let i = 0; i < BOOK_AT - 1; i += 1) {
    clearOne(w);
    play(w);
    tap(w, "b");
}
stage("before-book");

/** The book is read, Salma has come out of the yellow door and gone back in, and the laptop is on its way. */
clearOne(w);
play(w, 1);
stage("after-salma");
