// A speaker is a person id, never a display name, so a rename or a translation cannot lose a portrait: every `speaker` written in the words is someone known.
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { LOOK_OF, NAME_OF, PEOPLE, nameOf } from "../src/npcs/index.ts";

const walk = (dir) =>
    readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : n.endsWith(".ts") ? [join(dir, n)] : []));
const src = new URL("../src", import.meta.url).pathname;
const speakers = new Set(walk(src).flatMap((f) => [...readFileSync(f, "utf8").matchAll(/speaker: "([^"]+)"/g)].map((m) => m[1])));

test("every speaker in the words is a person id with a name and a look", () => {
    assert.ok(speakers.size >= 10);
    for (const id of speakers) {
        assert.ok(NAME_OF[id], `speaker "${id}" has no name: use a person id (PersonDef.id, "nour" or "salma")`);
        assert.ok(LOOK_OF[id], `speaker "${id}" has no look`);
    }
});

test("the name shown comes from the person, so renaming one changes nothing else", () => {
    assert.equal(nameOf("mother"), PEOPLE.find((p) => p.id === "mother").name);
    assert.equal(nameOf("nour"), "Nour");
    assert.equal(nameOf("somebody-new"), "somebody-new");
    // ids are lower-case: a display name used by mistake is caught above
    for (const id of speakers) assert.equal(id, id.toLowerCase());
});
