// Saving and loading: a game kept at a quiet moment comes back as it was (story, time, place, the rubble left in the lane), and never mid-sentence.
import assert from "node:assert/strict";
import test from "node:test";
import { createWorld } from "../src/world/index.ts";
import { createSaves, AUTO } from "../src/saves.ts";
import { SAVE_VERSION } from "../src/world/save.ts";
import { advance, clearOne, enterHome, findHome, heapCount, play, reachYard, rubbleBlocks, tap } from "./helpers.mjs";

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

const midway = () => {
    const w = createWorld();
    reachYard(w);
    findHome(w);
    clearOne(w);
    play(w);
    clearOne(w);
    play(w);
    tap(w, "b");
    return w;
};

test("a game saved in Fig Lane loads into a fresh world exactly as it was", () => {
    const w = midway();
    const store = storage();
    assert.equal(createSaves(w, store).save(), true);
    const b = createWorld();
    assert.equal(createSaves(b, store).load(), true);
    assert.equal(b.place(), "house");
    assert.deepEqual([b.hero.x, b.hero.y, b.hero.facing], [w.hero.x, w.hero.y, w.hero.facing]);
    assert.equal(b.story.cleared, 2);
    assert.equal(b.story.homeFound, true);
    assert.equal(b.story.clock.hour, w.story.clock.hour);
    assert.deepEqual(b.story.bag, w.story.bag);
    assert.deepEqual(rubbleBlocks(b), rubbleBlocks(w), "the same rubble is left");
    assert.equal(heapCount(b), heapCount(w), "and the same heap");
    // And she can go on: the next pile clears in the loaded world.
    clearOne(b);
    play(b);
    assert.equal(b.story.cleared, 3);
});

test("a game saved inside her house loads back inside, with the same fallen ceiling left", () => {
    const w = createWorld();
    reachYard(w);
    findHome(w);
    for (let i = 0; i < 3; i += 1) {
        clearOne(w);
        play(w);
        tap(w, "b");
        play(w);
    }
    enterHome(w);
    clearOne(w);
    play(w);
    advance(w, 60); // the find has settled in her hands
    const store = storage();
    assert.equal(createSaves(w, store).save(), true);
    const b = createWorld();
    assert.equal(createSaves(b, store).load(), true);
    assert.equal(b.place(), "home");
    assert.equal(b.story.cleared, 4);
    assert.match(b.story.quest, /Look through the house/, "she has been in");
    assert.deepEqual(rubbleBlocks(b), rubbleBlocks(w));
    assert.equal(rubbleBlocks(b).length, 2);
});

test("a saved game goes on to the end of the day: the map, the opening and the story are all as they were", () => {
    const w = midway();
    const store = storage();
    createSaves(w, store).save("stage");
    const b = createWorld();
    assert.equal(createSaves(b, store).load("stage"), true);
    assert.equal(b.story.openingTime, undefined, "the opening is not played again");
    assert.equal(b.story.hasMap, true);
    advance(b, 120);
    assert.equal(b.story.busy, false, "nothing starts by itself");
    assert.equal(b.story.phase, w.story.phase);
});

test("nothing is saved mid-sentence, in the tent, or in the opening", () => {
    const fresh = createWorld();
    const saves = createSaves(fresh, storage());
    assert.equal(saves.save(), false, "the opening");
    const w = createWorld();
    reachYard(w);
    assert.equal(createSaves(w, storage()).save(), true, "a quiet moment");
    const s = createSaves(w, storage());
    w.story.itemArrived("tin-scrap"); // she is saying what she found
    assert.equal(s.save("x"), false, "mid-sentence");
    assert.equal(s.has("x"), false);
});

test("slots are named, listed and cleared; a broken or old save is refused and changes nothing", () => {
    const w = midway();
    const store = storage();
    const saves = createSaves(w, store);
    saves.save();
    saves.save("before-salma");
    assert.deepEqual(saves.list(), [AUTO, "before-salma"]);
    assert.equal(saves.has("before-salma"), true);
    saves.clear("before-salma");
    assert.deepEqual(saves.list(), [AUTO]);
    const b = createWorld();
    const bad = createSaves(b, store);
    assert.equal(bad.import("junk", "not json"), true);
    assert.equal(bad.load("junk"), false);
    assert.equal(bad.import("old", JSON.stringify({ version: 0 })), true);
    assert.equal(bad.load("old"), false);
    assert.equal(bad.load("missing"), false);
    assert.equal(b.place(), "tent", "nothing changed");
});

test("the ready-made Fig Lane stage opens at the arrival, with every pile still there and her house not yet found", async () => {
    const { readFileSync } = await import("node:fs");
    const text = readFileSync(new URL("../dev/stages/ch1/fig-lane.json", import.meta.url), "utf8");
    const w = createWorld();
    assert.equal(w.load(text), true, "run `pnpm stages` if the saved shape changed");
    assert.equal(w.place(), "house");
    assert.equal(w.story.phase, "clearing");
    assert.equal(w.story.homeFound, false);
    assert.equal(w.story.hasMap, true);
    assert.equal(w.story.openingTime, undefined);
    assert.equal(rubbleBlocks(w).length, 9);
    findHome(w);
    clearOne(w);
    play(w);
    assert.equal(w.story.cleared, 1, "and she can go on from there");
});

test("every ready-made stage opens, is quiet, and the game goes on from it", async () => {
    const { readdirSync, readFileSync } = await import("node:fs");
    const root = new URL("../dev/stages/", import.meta.url);
    const names = readdirSync(root, { recursive: true }).filter((f) => f.endsWith(".json"));
    assert.ok(names.length > 1, "stages found");
    for (const file of names) {
        const w = createWorld();
        assert.equal(w.load(readFileSync(new URL(file, root), "utf8")), true, `${file}: run \`pnpm stages\` if the saved shape changed`);
        assert.equal(w.story.openingTime, undefined, `${file}: the opening is not played again`);
        const saved = JSON.parse(readFileSync(new URL(file, root), "utf8"));
        assert.equal(saved.version, SAVE_VERSION, `${file}: run \`pnpm stages\`: it is of an older save version`);
        const again = w.save();
        assert.ok(again !== undefined, `${file}: run \`pnpm stages\`: it does not open at a quiet moment, so it cannot be kept again`);
        assert.deepEqual(JSON.parse(again).story, saved.story, `${file}: run \`pnpm stages\`: loading it changes what it holds`);
        advance(w, 120);
        assert.equal(w.story.busy, false, `${file}: nothing starts by itself`);
    }
});

/** Opens one of the ready-made stages of Chapter 1. */
const openStage = async (name) => {
    const { readFileSync } = await import("node:fs");
    const w = createWorld();
    assert.equal(
        w.load(readFileSync(new URL(`../dev/stages/ch1/${name}.json`, import.meta.url), "utf8")),
        true,
        `${name}: run \`pnpm stages\``
    );
    return w;
};

test("the stages after Salma open at their step: the give-out, Mazen's dusk, the light going, bedtime and the second morning", async () => {
    const aid = await openStage("aid-open");
    assert.equal(aid.place(), "camp");
    assert.equal(aid.story.aidOpen, true, "the give-out is open");
    assert.equal(aid.story.items["food-bag"] ?? 0, 0, "nothing taken yet");

    const out = await openStage("give-out");
    assert.equal(out.story.items["food-bag"], 1, "the family's bag is in her hands");
    assert.equal(out.story.carrying, "bag");
    assert.equal(out.story.tableFilled, false);

    const dusk = await openStage("mazen-dusk");
    assert.ok(dusk.story.clock.hour >= 16, "from the afternoon");
    assert.equal(dusk.story.items["food-bag"], 1, "the bag is still with her");
    assert.deepEqual(dusk.story.skills, [], "he has not taught her yet");
    assert.ok(dusk.story.coins >= 2, "the copper is sold");

    const light = await openStage("light-going");
    assert.ok(light.story.clock.hour >= 18.5 && light.story.clock.hour < 19, "just before sunset");
    assert.deepEqual(light.story.skills, ["read-battery"]);

    const bedtime = await openStage("bedtime");
    assert.equal(bedtime.place(), "tent");
    assert.ok(bedtime.story.clock.hour >= 19, "after sunset");
    assert.equal(bedtime.story.clock.day, 1);
    assert.equal(bedtime.story.bedtime, false, "not yet lying down");

    const morning = await openStage("day2-morning");
    assert.equal(morning.story.clock.day, 2);
    assert.equal(morning.place(), "tent");
    assert.equal(morning.story.bedtime, false);
});

test("an unknown stage name is named in the console and does not stop the game", async () => {
    const { readFileSync } = await import("node:fs");
    const main = readFileSync(new URL("../src/main.ts", import.meta.url), "utf8");
    assert.match(main, /console\.(warn|info|log)\([^)]*stage/s, "main.ts says which stages exist");
});

test("the player's choice of look and names is kept in the save and comes back on loading", async () => {
    const { playerChoice, playerLook, setPlayerChoice, NOUR_LOOK } = await import("../src/player/index.ts");
    const { fill, playerName } = await import("../src/story/tokens.ts");
    const { nameOf } = await import("../src/npcs/index.ts");
    try {
        const w = midway();
        setPlayerChoice({ name: "Layla", camp: "Sea Camp" });
        const store = storage();
        assert.equal(createSaves(w, store).save(), true);
        const text = createSaves(w, store).export();
        assert.equal(JSON.parse(text).version, 6);
        assert.deepEqual(JSON.parse(text).player, { look: NOUR_LOOK, name: "Layla", camp: "Sea Camp" });
        setPlayerChoice();
        assert.equal(playerName(), "Nour");
        const b = createWorld();
        assert.equal(createSaves(b, store).load(), true);
        assert.equal(playerChoice().name, "Layla");
        assert.equal(playerChoice().camp, "Sea Camp");
        assert.equal(fill("Thank you, {player}."), "Thank you, Layla.");
        assert.equal(nameOf("nour"), "Layla");
        assert.deepEqual(playerLook(), NOUR_LOOK);
    } finally {
        setPlayerChoice();
    }
});

test("a save from before the player's choice loads with the default look and names", async () => {
    const { playerChoice, playerLook, setPlayerChoice, NOUR_LOOK } = await import("../src/player/index.ts");
    const { playerName } = await import("../src/story/tokens.ts");
    try {
        setPlayerChoice({ name: "Layla" });
        const w = midway();
        const old = JSON.parse(w.save());
        delete old.player;
        old.version = 4;
        const b = createWorld();
        assert.equal(b.load(JSON.stringify(old)), true, "version 4 still loads");
        assert.equal(b.place(), "house");
        assert.equal(playerChoice().name, undefined);
        assert.equal(playerName(), "Nour");
        assert.deepEqual(playerLook(), NOUR_LOOK);
    } finally {
        setPlayerChoice();
    }
});

test("a save from when stamina was in olives loads with the same fraction of full, in percent", async () => {
    const w = midway();
    const old = JSON.parse(w.save());
    old.version = 5;
    old.story.state.stamina = 4.5;
    const b = createWorld();
    assert.equal(b.load(JSON.stringify(old)), true, "version 5 still loads");
    const { MAX_STAMINA } = await import("../src/systems/stamina/tuning.ts");
    assert.equal(b.story.stamina, (4.5 / 10) * MAX_STAMINA, "4.5 olives of 10 is the same fraction of MAX_STAMINA: 45%");
    assert.equal(b.story.stamina, 45);
    assert.equal(b.story.body.tiredness, "tired", "and her body shows the same as it did");
    const meal = JSON.parse(JSON.stringify(old));
    meal.story.state.eating = { left: 1.2, total: 2.4, from: 4.5, to: 8 };
    const m = createWorld();
    assert.equal(m.load(JSON.stringify(meal)), true);
    assert.deepEqual(
        m.story.snapshot().state.eating,
        { left: 1.2, total: 2.4, from: 45, to: 80 },
        "a meal half eaten runs over the same fraction, in the same seconds"
    );
    const odd = JSON.parse(JSON.stringify(meal));
    delete odd.story.state.stamina;
    const o = createWorld();
    assert.equal(o.load(JSON.stringify(odd)), true);
    assert.deepEqual(
        o.story.snapshot().state.eating,
        { left: 1.2, total: 2.4, from: 45, to: 80 },
        "the meal is turned into percent on its own, even with no stamina beside it"
    );
    old.version = 4;
    delete old.player;
    const c = createWorld();
    assert.equal(c.load(JSON.stringify(old)), true, "version 4 too");
    assert.equal(c.story.stamina, 45);
    const now = JSON.parse(w.save());
    now.story.state.stamina = 45;
    const d = createWorld();
    assert.equal(d.load(JSON.stringify(now)), true);
    assert.equal(d.story.stamina, 45, "a save of this version is left as it is");
});

test("a save with a bad look or bad names gets the defaults for those parts, and still loads", async () => {
    const { playerChoice, playerLook, setPlayerChoice, NOUR_LOOK } = await import("../src/player/index.ts");
    try {
        const w = midway();
        const save = JSON.parse(w.save());
        save.player = { look: { ...NOUR_LOOK, topColor: "#ff00ff", hat: "crown" }, name: "{camp}<b>", camp: "x".repeat(40) };
        const b = createWorld();
        assert.equal(b.load(JSON.stringify(save)), true);
        assert.deepEqual(playerLook(), NOUR_LOOK, "a colour not offered, or a part she has no option for, is dropped");
        assert.equal(playerChoice().name, undefined, "a token or markup is no name");
        assert.equal(playerChoice().camp, undefined, "too long");
        save.player = "junk";
        assert.equal(createWorld().load(JSON.stringify(save)), true);
        assert.deepEqual(playerLook(), NOUR_LOOK);
    } finally {
        setPlayerChoice();
    }
});

test("names are letters of any script, with spaces, apostrophes and hyphens between them, up to the longest allowed", async () => {
    const { cleanName } = await import("../src/player/index.ts");
    const { NAME_MAX } = await import("../src/player/tuning.ts");
    assert.equal(cleanName("  Nour  "), "Nour");
    assert.equal(cleanName("نور"), "نور");
    assert.equal(cleanName("Umm Ali"), "Umm Ali");
    assert.equal(cleanName("O'Neill-Haddad"), "O'Neill-Haddad");
    assert.equal(cleanName("a".repeat(NAME_MAX)), "a".repeat(NAME_MAX));
    for (const bad of ["", "   ", "a".repeat(NAME_MAX + 1), "{player}", "<i>x</i>", "-Nour", "Nour1", 7, undefined])
        assert.equal(cleanName(bad), undefined, String(bad));
});
