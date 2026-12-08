import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import test from "node:test";

// Words are kept apart from rules so whoever writes the story never has to read rules to edit it. A words file is `text.ts` or `*.text.ts`
// (in a system's or a chapter step's folder), anything in `src/content/`, or a person's `dialogue/` files. Each imports only types.
const src = new URL("../src", import.meta.url).pathname;
const walk = (dir) =>
    readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : n.endsWith(".ts") ? [join(dir, n)] : []));
const all = walk(src);
const isWords = (f) =>
    /(^|\/)(text|[\w-]+\.text)\.ts$/.test(f) || f.startsWith(join(src, "content") + "/") || /\/npcs\/[^/]+\/dialogue\/[^/]+\.ts$/.test(f);
const files = all.filter(isWords);
const contentTypes = join(src, "content", "types.ts");

test("words files exist in every place they belong", () => {
    assert.ok(files.length >= 100, `found ${files.length}`);
    for (const dir of ["systems", "chapters", "npcs", "content"])
        assert.ok(
            files.some((f) => f.startsWith(join(src, dir))),
            dir
        );
});

test("a words file imports only types, and only from src/content/types.ts, the engine's types or another words file", () => {
    for (const file of files) {
        const text = readFileSync(file, "utf8");
        for (const m of text.matchAll(/^import\s+(.*?)\s+from\s+"([^"]+)"/gms)) {
            assert.match(m[1], /^type\b/, `${file}: "${m[0]}" must be a type-only import`);
            if (!m[2].startsWith(".")) continue;
            const target = resolve(dirname(file), m[2]);
            assert.ok(target === contentTypes || isWords(target), `${file}: ${m[2]} must be src/content/types.ts or a words file`);
        }
    }
});

test("rules files hold no dialogue: the words live in words files", () => {
    for (const file of all.filter((f) => /\/rules\.ts$/.test(f))) {
        assert.doesNotMatch(readFileSync(file, "utf8"), /speaker:\s*"/, `${file}: a spoken line belongs in a text.ts`);
    }
});
