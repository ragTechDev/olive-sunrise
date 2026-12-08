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

test("content imports nothing from outside src/content, except types", () => {
    for (const file of files) {
        const text = readFileSync(file, "utf8");
        for (const m of text.matchAll(/^import\s+(.*?)\s+from\s+"([^"]+)"/gms)) {
            // Within src/content a file may import values (the registry gathers each person's folder); outside it, only types.
            const inside = m[2].startsWith(".") && resolve(dirname(file), m[2]).startsWith(root);
            if (!inside) assert.match(m[1], /^type\b/, `${file}: "${m[0]}" must be a type-only import`);
            if (m[2].startsWith(".")) assert.ok(inside, `${file}: ${m[2]} reaches outside src/content`);
        }
    }
});
