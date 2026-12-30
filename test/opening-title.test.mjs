// The opening from the title scene (#56): New game, the customization screen's choice put in use, and the whole opening played with real input,
// once with the defaults and once with a look and names of the player's own; and Continue, which picks a kept game up where it was left. Each
// run takes the page's own steps (src/main.ts): the title menu, the save erased, the choice confirmed, the world made, the save loaded.
// The steps are written out here, not called from the page: main.ts mixes them with the canvas and the DOM, and its `customize()` is still a
// stub that keeps the defaults. Once the customization sheet is mounted there, move the steps into one function both can call, so a step
// dropped from the page fails here too.
import assert from "node:assert/strict";
import test from "node:test";
import { LOOK_OF } from "../src/npcs/index.ts";
import {
    NOUR_LOOK,
    confirmChoice,
    lookOf,
    playerChoice,
    playerGender,
    playerLook,
    setPick,
    setPlayerChoice,
    startPick
} from "../src/player/index.ts";
import { defaultCampName, defaultPlayerName } from "../src/story/tokens.ts";
import { titleMenu } from "../src/systems/title/rules.ts";
import { choiceIn, clearSave, createSaves, saveStatus } from "../src/saves.ts";
import { createWorld } from "../src/world/index.ts";
import { findHome, reachYard, throughSalma } from "./helpers.mjs";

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

/** The page opening on the plain address: the auto save's choice read for the picture, and the title menu with the cursor's first option chosen. */
const atTitle = (store) => {
    setPlayerChoice(choiceIn(store));
    const menu = titleMenu(saveStatus(store));
    menu.choose();
    return menu.chosen;
};

/** New game: the save erased, and Begin on the customization screen with `chosen` (look and gender) and `typed` (the names as typed). */
const begin = (store, chosen, typed) => {
    clearSave(store);
    const result = confirmChoice(chosen, typed, { name: defaultPlayerName(), camp: defaultCampName() });
    assert.equal(result.ok, true, "the screen lets them begin");
    setPlayerChoice(result.choice);
    return result.choice;
};

/** Every line shown on the way, said or in the quest line, as the player reads it (the tokens filled in). */
const watchLines = (w) => {
    const lines = new Set();
    const advance = w.game.advance.bind(w.game);
    w.game.advance = (dt) => {
        advance(dt);
        const text = w.story.dialogue.line?.text;
        if (text) lines.add(text);
        if (w.story.quest) lines.add(w.story.quest);
    };
    return lines;
};

/** From the yard to the end of the opening arc as built: her house found, the piles cleared, the book, Salma and the laptop's parts. */
const finish = (w) => {
    findHome(w);
    throughSalma(w);
    assert.equal(w.story.phase, "parts", "the quest chain has reached the laptop's parts");
    assert.ok(w.story.contacts.includes("salma"), "and Salma's number is kept");
};

test("a new game from the title scene with the defaults plays the whole opening as Nour", () => {
    const store = storage();
    try {
        assert.equal(atTitle(store), "new", "with no save, New game starts at once");
        const choice = begin(store, { look: NOUR_LOOK }, { camp: defaultCampName() });
        assert.deepEqual(choice, { look: NOUR_LOOK }, "the defaults store no names, so they follow the language");
        const w = createWorld();
        const lines = watchLines(w);
        reachYard(w);
        finish(w);
        const all = [...lines].join("\n");
        assert.ok(all.includes(defaultPlayerName()), "her name is in what is said");
        assert.ok(all.includes(defaultCampName()), "and the tent city's");
        assert.doesNotMatch(all, /\{\w+\}/, "no token is left unfilled");
        assert.deepEqual(playerLook(), NOUR_LOOK);
    } finally {
        setPlayerChoice();
    }
});

test("a new game with a look and names of the player's own plays the whole opening with them", () => {
    const store = storage();
    const pick = setPick(startPick("man"), "hairColor", "red");
    const look = lookOf(pick);
    try {
        assert.equal(atTitle(store), "new");
        begin(store, { look, gender: "man" }, { name: "Karim", camp: "Sea Camp" });
        assert.equal(playerChoice().name, "Karim");
        const w = createWorld();
        const lines = watchLines(w);
        reachYard(w);
        finish(w);
        const all = [...lines].join("\n");
        assert.ok(all.includes("Karim"), "the chosen name is in what is said");
        assert.ok(all.includes("Sea Camp"), "and the tent city's chosen name");
        assert.ok(!all.includes(defaultPlayerName()), "never the default name");
        assert.ok(!all.includes(defaultCampName()), "nor the default tent city's");
        assert.doesNotMatch(all, /\{\w+\}/, "no token is left unfilled");
        assert.equal(playerGender(), "man");
        assert.deepEqual(playerLook(), look, "the chosen look is the one drawn");
        assert.deepEqual(LOOK_OF.nour, look, "and the one in the portraits");
        assert.notDeepEqual(look, NOUR_LOOK);
    } finally {
        setPlayerChoice();
    }
});

test("Continue on the title scene picks a game kept part-way up where it was left, with its look and names", () => {
    const store = storage();
    const look = lookOf(startPick("fluid"));
    try {
        atTitle(store);
        begin(store, { look, gender: "fluid" }, { name: "Rami", camp: "Sea Camp" });
        const first = createWorld();
        reachYard(first);
        assert.equal(createSaves(first, store).save(), true, "kept part-way, in the yard");
        const where = { place: first.place(), tile: [first.hero.tx, first.hero.ty], phase: first.story.phase };

        // A fresh page: nothing of the first run is in use until the title scene reads the save.
        setPlayerChoice();
        assert.equal(atTitle(store), "continue", "with a save, Continue is under the cursor");
        assert.equal(playerChoice().name, "Rami", "the title scene shows the kept names");
        const w = createWorld();
        assert.equal(createSaves(w, store).load(), true);
        assert.deepEqual({ place: w.place(), tile: [w.hero.tx, w.hero.ty], phase: w.story.phase }, where, "where it was kept");
        assert.equal(w.story.hasMap, true);
        assert.deepEqual(playerLook(), look);
        assert.equal(playerGender(), "fluid");
        assert.equal(playerChoice().camp, "Sea Camp");
        finish(w);
    } finally {
        setPlayerChoice();
    }
});
