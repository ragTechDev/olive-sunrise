// `{player}` stands for her name in spoken words, so it follows whatever she is called; a message that takes numbers names its slots the same way.
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import {
    CAMP_TOKEN,
    PARAMS,
    PLAYER_TOKEN,
    PRONOUN_TOKENS,
    byInput,
    campName,
    fill,
    filled,
    format,
    formatLines,
    plural
} from "../src/story/tokens.ts";
import { setPlayerChoice } from "../src/player/index.ts";

test("the token is replaced everywhere in a line, by her name or by one given", () => {
    assert.equal(fill("{player}? {player}! Is that you?"), "Nour? Nour! Is that you?");
    assert.equal(fill("Come, {player}.", "Layan"), "Come, Layan.");
    assert.equal(fill("Nothing to fill."), "Nothing to fill.");
    assert.deepEqual(filled({ speaker: "mother", text: "Eat, {player}." }), { speaker: "mother", text: "Eat, Nour." });
});

test("a message's slots are filled from its parameters, and {player} is left for the name", () => {
    assert.equal(format("Find cardboard: {found} of {goal}.", { found: 1, goal: 3 }), "Find cardboard: 1 of 3.");
    assert.equal(format("Come, {player}: {found} left.", { found: 2 }), "Come, {player}: 2 left.");
    assert.equal(format("{goal} and {goal}", { goal: 0 }), "0 and 0");
    assert.equal(format("A {missing} slot.", {}), "A {missing} slot.", "a slot with no value is left as written");
    assert.deepEqual(formatLines([{ speaker: "sami", text: "{price} coins." }], { price: 40 }), [{ speaker: "sami", text: "40 coins." }]);
});

test("a counted message picks its form by the language's plural rules, and touch words by the controls", () => {
    const pieces = { one: "{count} piece", other: "{count} pieces" };
    assert.equal(plural(pieces, 1), "1 piece");
    assert.equal(plural(pieces, 0), "0 pieces");
    assert.equal(plural(pieces, 2), "2 pieces");
    const ar = { zero: "zero", one: "one", two: "two", few: "few", many: "many", other: "other" };
    assert.deepEqual(
        [0, 1, 2, 3, 11, 100].map((n) => plural(ar, n, "ar")),
        ["zero", "one", "two", "few", "many", "other"]
    );
    assert.equal(plural({ other: "{count} things" }, 1, "ar"), "1 things", "a missing form falls back to other");
    assert.equal(byInput({ touch: "press A", keys: "press Space" }, true), "press A");
    assert.equal(byInput({ touch: "press A", keys: "press Space" }, false), "press Space");
});

test("{camp} is the tent city's name: the default, or the one the player chose; a name is put in as plain text", () => {
    try {
        assert.equal(campName(), "Tent City");
        assert.equal(fill("Back to {camp}, {player}."), "Back to Tent City, Nour.");
        setPlayerChoice({ name: "Layla", camp: "Sea Camp" });
        assert.equal(fill("Back to {camp}, {player}."), "Back to Sea Camp, Layla.");
        // Put in once, in one pass: what the name holds is never read again as a token.
        assert.equal(fill("{player} of {camp}", "{camp}", "<b>x</b>"), "{camp} of <b>x</b>");
        assert.equal(format("{found} in {camp}", { found: 2 }), "2 in {camp}", "left for `fill`");
    } finally {
        setPlayerChoice();
    }
});

test("the only tokens in the words are {player}, {camp}, the words for the gender and the named slots (a typo would be shown as it is written)", () => {
    const tokens = new Set([PLAYER_TOKEN, CAMP_TOKEN, ...PRONOUN_TOKENS.map((p) => `{${p}}`), ...PARAMS.map((p) => `{${p}}`)]);
    const walk = (d) =>
        readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : n.endsWith(".ts") ? [join(d, n)] : []));
    const src = new URL("../src", import.meta.url).pathname;
    let uses = 0;
    for (const file of walk(src)) {
        if (file.endsWith("story/tokens.ts")) continue;
        for (const m of readFileSync(file, "utf8").matchAll(/"[^"\n]*(\{[A-Za-z_]+\})[^"\n]*"/g)) {
            // template placeholders in code (`${x}`) are not words
            if (m[0].includes("${")) continue;
            for (const [token] of m[0].matchAll(/\{[A-Za-z_]+\}/g)) assert.ok(tokens.has(token), `${file}: ${token}`);
            if (m[0].includes(PLAYER_TOKEN)) uses += 1;
        }
    }
    assert.ok(uses >= 10, "the neighbours' words use the token");
});
