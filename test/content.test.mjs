// `src/content/` is words only, and depends on nothing outside itself, so whoever writes the story never has to read rules to edit it.
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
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
