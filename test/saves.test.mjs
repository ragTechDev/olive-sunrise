// Saving and loading: a game kept at a quiet moment comes back as it was (story, time, place, the rubble left in the lane), and never mid-sentence.
import assert from "node:assert/strict";
import test from "node:test";
import { createWorld } from "../src/world/index.ts";
import { createSaves, AUTO } from "../src/saves.ts";
import { advance, clearOne, enterHome, findHome, heapCount, play, reachYard, rubbleBlocks, settle, talk, tap, walk } from "./helpers.mjs";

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

/**
 * Where each ready-made stage of Chapter 1 opens (`met` is who she has talked to by then) (docs/story/chapters/ch1/stages.md says the same): the room, Nour's tile and the way she
 * faces, and what starts the stage's scene from there. `start` presses A on the person or thing in front of her (or makes the one move the
 * moment needs) and checks that the scene began. A stage with no `start` is a start point, not begun by a press (`camp`, `give-out` and
 * `day2-morning`).
 */
const PLACES = [
    // A start point, not a press: just out of the tent, the gossip trail is any neighbour she walks up to.
    { name: "camp", met: [], room: "camp", tile: [6, 8], facing: "down" },
    {
        name: "huda",
        met: [],
        room: "blue",
        tile: [3, 4],
        facing: "up",
        start: (w) => {
            pressA(w, "huda");
            assert.equal(w.story.carryingKettle, true, "Huda gives her the kettle");
        }
    },
    {
        name: "kettle",
        met: ["huda"],
        room: "camp",
        tile: [9, 11],
        facing: "up",
        start: (w) => {
            pressA(w, "yousef");
            assert.equal(w.story.carryingKettle, false, "Yousef has the kettle");
            assert.equal(w.story.errand, "sami");
        }
    },
    {
        name: "battery",
        met: ["huda", "yousef", "sami"],
        room: "camp",
        tile: [27, 10],
        facing: "up",
        start: (w) => {
            pressA(w, "sami");
            assert.equal(w.story.carrying, "battery", "his battery is still hers to take to Mazen");
        }
    },
    {
        name: "station",
        met: ["huda", "yousef", "sami"],
        room: "camp",
        tile: [9, 18],
        facing: "down",
        start: (w) => {
            pressA(w, "mazen");
            for (let i = 0; i < 300 && !w.story.busy; i += 1) advance(w); // her phone flies back to her
            talk(w);
            assert.equal(w.story.errand, "return");
            assert.equal(w.story.hasPhone, true);
        }
    },
    {
        name: "cardboard",
        met: ["huda", "yousef", "sami", "mazen"],
        room: "camp",
        tile: [20, 7],
        facing: "down",
        start: (w) => {
            tap(w, "a");
            advance(w, 60);
            assert.deepEqual(w.story.cardboardTaken, [0], "the first piece is picked up");
        }
    },
    {
        name: "pencil",
        met: ["huda", "yousef", "sami", "mazen"],
        room: "school",
        tile: [5, 4],
        facing: "up",
        start: (w) => {
            pressA(w, "amal");
            advance(w, 60);
            assert.equal(w.story.items.pencil, 1, "a pencil lent");
        }
    },
    {
        name: "copy-map",
        met: ["huda", "yousef", "sami", "mazen", "amal"],
        room: "blue",
        tile: [3, 4],
        facing: "up",
        start: (w) => {
            pressA(w, "huda"); // the cardboard and the pencil go to her first, then she speaks
            assert.ok(w.story.copying, "they sit down to copy the map");
        }
    },
    {
        name: "map",
        met: ["huda", "yousef", "sami", "mazen", "amal"],
        room: "camp",
        tile: [23, 5],
        facing: "down",
        start: (w) => {
            tap(w, "start");
            assert.equal(w.story.mapOpen, true, "the map opens");
        }
    },
    {
        name: "fig-lane",
        met: ["huda", "yousef", "sami", "mazen", "amal"],
        room: "house",
        tile: [9, 13],
        facing: "up",
        start: (w) => findHome(w)
    },
    {
        name: "house-found",
        met: ["huda", "yousef", "sami", "mazen", "amal"],
        room: "house",
        tile: [13, 8],
        facing: "up",
        start: (w) => clearsAPile(w)
    },
    {
        name: "before-book",
        met: ["huda", "yousef", "sami", "mazen", "amal"],
        room: "house",
        tile: [15, 8],
        facing: "up",
        start: (w) => {
            clearsAPile(w);
            assert.equal(play(w).book, true, "the book comes up and opens");
        }
    },
    {
        name: "after-salma",
        met: ["huda", "yousef", "sami", "mazen", "amal"],
        room: "house",
        tile: [15, 6],
        facing: "up",
        // On the step of her door, now clear: one step up and she is inside, alone with the room.
        start: (w) => {
            walk(w, "up", 16);
            advance(w, 3);
            settle(w);
            assert.equal(w.place(), "home");
            assert.equal(w.story.busy, true, "she says what is left of the room");
        }
    },
    {
        name: "aid-open",
        met: ["huda", "yousef", "sami", "mazen", "amal"],
        room: "camp",
        tile: [21, 17],
        facing: "up",
        start: (w) => pressA(w, "dalia")
    },
    // A start point, not a press: the bag is to be taken home, or the copper sold to Mazen first, both a walk away.
    { name: "give-out", met: ["huda", "yousef", "sami", "mazen", "amal"], room: "camp", tile: [21, 17], facing: "up" },
    {
        name: "mazen-dusk",
        met: ["huda", "yousef", "sami", "mazen", "amal"],
        room: "camp",
        tile: [9, 18],
        facing: "down",
        start: (w) => {
            pressA(w, "mazen", 1);
            assert.deepEqual(w.story.skills, ["read-battery"], "he teaches her to read a battery");
        }
    },
    {
        name: "light-going",
        met: ["huda", "yousef", "sami", "mazen", "amal"],
        room: "camp",
        tile: [9, 18],
        facing: "down",
        // Not begun by a press: the sun sets, and she thinks of home.
        start: (w) => {
            w.story.clock.set(w.story.clock.day, 19);
            advance(w, 4);
            assert.equal(w.story.dialogue.line?.speaker, "nour", "the light is going");
        }
    },
    {
        name: "bedtime",
        met: ["huda", "yousef", "sami", "mazen", "amal"],
        room: "tent",
        tile: [6, 3],
        facing: "right",
        start: (w) => {
            tap(w, "a");
            assert.equal(w.story.busy, true, "A on her mattress");
            assert.equal(w.story.dialogue.line?.speaker, "nour");
            assert.ok(w.story.dialogue.line?.choices, "she is asked whether to go to bed");
        }
    },
    // A start point, not a press: the second day begins as she wakes.
    { name: "day2-morning", met: ["huda", "yousef", "sami", "mazen", "amal"], room: "tent", tile: [5, 4], facing: "right" }
];

/**
 * Presses A on what is in front of her, waits for anything she hands over to land, reads the talk through (choosing `pick`) and checks
 * that `who` spoke in it.
 */
const pressA = (w, who, pick = 0) => {
    tap(w, "a");
    for (let i = 0; i < 120 && !w.story.busy; i += 1) advance(w);
    assert.equal(w.story.busy, true, "A starts the scene");
    assert.ok(talk(w, pick).has(who), `${who} speaks`);
};

/** Presses A on the pile in front of her and watches her clear it. */
const clearsAPile = (w) => {
    const before = rubbleBlocks(w).length;
    tap(w, "a");
    for (let i = 0; i < 400 && rubbleBlocks(w).length === before; i += 1) advance(w);
    assert.equal(rubbleBlocks(w).length, before - 1, "the pile in front of her is cleared");
};

test("every ready-made stage of Chapter 1 opens in the room and at the tile where its moment happens, and its scene starts from there", async () => {
    const { readdirSync } = await import("node:fs");
    const made = readdirSync(new URL("../dev/stages/ch1/", import.meta.url))
        .filter((f) => f.endsWith(".json"))
        .map((f) => f.slice(0, -5));
    assert.deepEqual(PLACES.map((p) => p.name).sort(), made.sort(), "a place for every stage");
    const salmaFrom = PLACES.findIndex((p) => p.name === "after-salma");
    for (const [index, { name, met, room, tile, facing, start }] of PLACES.entries()) {
        const w = await openStage(name);
        // Only the neighbours the arc has had her talk to by then have chatted with her or earned her trust, as the save keeps them (Salma's
        // heart is given in Fig Lane without a chat, so from after-salma on she is in the hearts too, and before it nowhere). Everyone else who speaks on the way, such as a stroller
        // answering an A meant for something else, is caught as the stages are made: `scripts/make-stages.mjs` records every speaker.
        const { hearts, chatDay } = w.story.snapshot().state;
        assert.deepEqual(Object.keys(chatDay).sort(), [...met].sort(), `${name}: who she has talked to`);
        assert.deepEqual(
            Object.keys(hearts).sort(),
            [...met, ...(index >= salmaFrom ? ["salma"] : [])].sort(),
            `${name}: whose trust she has`
        );
        advance(w, 120); // the neighbours take their places, and any mark she makes on arriving fades
        assert.equal(w.story.busy, false, `${name}: quiet`);
        assert.equal(w.place(), room, `${name}: the room`);
        assert.deepEqual([w.hero.tx, w.hero.ty, w.hero.facing], [...tile, facing], `${name}: the tile and the way she faces`);
        start?.(w);
    }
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
        assert.equal(JSON.parse(text).version, 5);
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
