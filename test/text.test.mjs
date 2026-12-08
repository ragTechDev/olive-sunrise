// `{player}` stands for her name in spoken words, so it follows whatever she is called.
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { PLAYER_TOKEN, fill, filled } from "../src/story/tokens.ts";

test("the token is replaced everywhere in a line, by her name or by one given", () => {
    assert.equal(fill("{player}? {player}! Is that you?"), "Nour? Nour! Is that you?");
    assert.equal(fill("Come, {player}.", "Layan"), "Come, Layan.");
    assert.equal(fill("Nothing to fill."), "Nothing to fill.");
    assert.deepEqual(filled({ speaker: "mother", text: "Eat, {player}." }), { speaker: "mother", text: "Eat, Nour." });
});

test("the only token in the words is {player} (a typo would be shown as it is written)", () => {
    const walk = (d) =>
        readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : n.endsWith(".ts") ? [join(d, n)] : []));
    const src = new URL("../src", import.meta.url).pathname;
    let uses = 0;
    for (const file of walk(src)) {
        if (file.endsWith("story/tokens.ts")) continue;
        for (const m of readFileSync(file, "utf8").matchAll(/"[^"\n]*(\{[A-Za-z_]+\})[^"\n]*"/g)) {
            // template placeholders in code (`${x}`) are not words
            if (m[0].includes("${")) continue;
            assert.equal(m[1], PLAYER_TOKEN, `${file}: ${m[1]}`);
            uses += 1;
        }
    }
    assert.ok(uses >= 10, "the neighbours' words use the token");
});
