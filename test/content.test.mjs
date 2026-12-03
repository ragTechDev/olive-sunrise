// `content/` is words only, so whoever writes the story never has to read rules to edit it.
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const walk = (dir) =>
    readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : n.endsWith(".ts") ? [join(dir, n)] : []));
const files = walk(new URL("../content", import.meta.url).pathname);

test("content has files", () => assert.ok(files.length >= 4));

test("content imports only types, and never the game's rules", () => {
    for (const file of files) {
        const text = readFileSync(file, "utf8");
        for (const m of text.matchAll(/^import\s+(.*?)\s+from\s+"([^"]+)"/gm)) {
            assert.match(m[1], /^type\b/, `${file}: "${m[0]}" must be a type-only import`);
        }
    }
});
