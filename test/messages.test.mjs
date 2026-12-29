// Every message has an id, from where it is written (src/story/messages.ts, docs/systems/language.md), so another language can be checked
// against English line by line. Words are data: a words file exports no functions, and the screen's components hold no words of their own.
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { isWordsFile, messagesOf, prefixOf } from "../src/story/messages.ts";

const src = fileURLToPath(new URL("../src", import.meta.url));
const walk = (dir) =>
    readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : n.endsWith(".ts") ? [join(dir, n)] : []));
const all = walk(src);
const wordsFiles = all.filter(isWordsFile);
const modules = await Promise.all(
    wordsFiles.map(async (file) => ({ file, prefix: prefixOf(file), exports: await import(pathToFileURL(file).href) }))
);

test("a words file is data: it exports no functions, so a translation can give the same words without code", () => {
    for (const { file, exports } of modules)
        for (const [name, value] of Object.entries(exports))
            assert.notEqual(
                typeof value,
                "function",
                `${file}: ${name} is a function; make it a message with {slots} (src/story/tokens.ts)`
            );
});

test("every message has one id, and no two words files share a start", () => {
    const ids = new Map();
    const prefixes = new Set();
    for (const { file, prefix, exports } of modules) {
        assert.ok(prefix, `${file} has no id`);
        assert.ok(!prefixes.has(prefix), `${file}: ${prefix} is used by another words file`);
        prefixes.add(prefix);
        const { messages, duplicates } = messagesOf(prefix, exports);
        assert.deepEqual(duplicates, [], `${file}: ids given twice`);
        for (const [id, text] of messages) {
            assert.ok(!ids.has(id), `${id} is in ${file} and ${ids.get(id)}`);
            assert.equal(typeof text, "string", id);
            ids.set(id, file);
        }
    }
    assert.ok(ids.size > 300, `found ${ids.size} messages`);
});

test("ids follow the folders, so they read as where the words are", () => {
    const all = new Map(modules.flatMap(({ prefix, exports }) => [...messagesOf(prefix, exports).messages]));
    assert.match(all.get("ch1.opening.errand.HUDA_ASK.0"), /^\{player\}! You look like someone/);
    assert.equal(all.has("ch1.opening.errand.HUDA_ASK.1"), false, "Nour's mark is not a message");
    assert.equal(all.get("ch1.opening.copy.AMAL_PENCIL.2.choices.warm.label"), "I will bring it back by tonight.");
    assert.equal(all.get("npcs.maryam.moments.dust-scarf.lines.0"), "You are going to the house? Take a scarf for the dust.");
    assert.equal(all.get("ch1.opening.hints.HINT_MAP.touch"), "Press Start, move with the pad and press A on the house.");
    assert.equal(all.get("ui.PRESS.next.keys"), "Press Space");
    assert.equal(all.get("places.world-map.AREA_NAMES.camp"), "{camp}");
    assert.equal(all.get("places.camp.NAME"), "Tent City");
    assert.equal(all.get("systems.stamina.AFTER.tired.0"), "Whew. I am slowing down. Something to eat would help.");
    assert.equal(all.get("ch1.opening.copy.HUDA_SEES.pieces.one"), "{count} piece of cardboard");
});

test("each person's dialogue sets have their own ids", () => {
    for (const { file, exports } of modules.filter((m) => m.prefix.endsWith(".moments"))) {
        const ids = exports.moments.map((set) => set.id);
        assert.ok(
            ids.every((id) => /^[a-z0-9-]+$/.test(id)),
            `${file}: a set id is lower case words joined by "-"`
        );
        assert.equal(new Set(ids).size, ids.length, `${file}: two sets share an id`);
    }
});

test("the screen's components hold no words of their own: they are in src/ui/text.ts", () => {
    for (const file of all.filter((f) => !isWordsFile(f) && /[\\/](ui|places)[\\/]/.test(f))) {
        readFileSync(file, "utf8")
            .split("\n")
            .forEach((line, i) => {
                if (/^\s*(\/\/|\*|\/\*)/.test(line)) return;
                for (const [, , words] of line.matchAll(/(["`])((?:(?!\1).)*?)\1/g))
                    assert.doesNotMatch(words, /^[A-Z][a-z]+,? [a-z]+ [a-z]/, `${file}:${i + 1}: "${words}" belongs in a words file`);
            });
    }
});
