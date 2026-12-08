// `src/content/` is words only, and depends on nothing outside itself, so whoever writes the story never has to read rules to edit it.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import test from "node:test";

const root = new URL("../src/content", import.meta.url).pathname;
const walk = (dir) =>
    readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : n.endsWith(".ts") ? [join(dir, n)] : []));
const files = walk(root);

test("content has files", () => assert.ok(files.length >= 4));

test("content imports only types, and nothing from outside src/content", () => {
    for (const file of files) {
        const text = readFileSync(file, "utf8");
        for (const m of text.matchAll(/^import\s+(.*?)\s+from\s+"([^"]+)"/gms)) {
            assert.match(m[1], /^type\b/, `${file}: "${m[0]}" must be a type-only import`);
            if (m[2].startsWith("."))
                assert.ok(resolve(dirname(file), m[2]).startsWith(root), `${file}: ${m[2]} reaches outside src/content`);
        }
    }
});

// A person's words sit in their own folder (`src/npcs/<id>/dialogue/`: `anyday.ts`, `moments.ts`, and a file per language later), beside their look and schedule.
// Those files are words only: type-only imports, and only from src/content/types.ts.
const npcs = new URL("../src/npcs", import.meta.url).pathname;
const words = readdirSync(npcs)
    .filter((n) => existsSync(join(npcs, n, "dialogue")))
    .flatMap((n) =>
        readdirSync(join(npcs, n, "dialogue"))
            .filter((f) => f.endsWith(".ts"))
            .map((f) => join(npcs, n, "dialogue", f))
    );

test("each person's words are type-only and read only src/content/types.ts", () => {
    assert.ok(words.length >= 90);
    const types = join(root, "types.ts");
    for (const file of words) {
        for (const m of readFileSync(file, "utf8").matchAll(/^import\s+(.*?)\s+from\s+"([^"]+)"/gms)) {
            assert.match(m[1], /^type\b/, `${file}: "${m[0]}" must be a type-only import`);
            assert.equal(resolve(dirname(file), m[2]), types.replace(/\.ts$/, "") + ".ts", `${file}: ${m[2]} must be src/content/types.ts`);
        }
    }
});
