// How the page opens: a link that names how to start goes straight into the game as before; only the plain address opens on the title scene.
import assert from "node:assert/strict";
import test from "node:test";
import { startFrom } from "../src/start.ts";

const stages = new Set(["ch1/fig-lane"]);
const from = (query, has = (name) => stages.has(name)) => startFrom(new URLSearchParams(query), has);

test("?new, ?slot and ?stage skip the title scene and start as they always have", () => {
    assert.deepEqual(from("?new"), { kind: "new" });
    assert.deepEqual(from("?slot=before-salma"), { kind: "slot", slot: "before-salma" });
    assert.deepEqual(from("?stage=ch1/fig-lane"), { kind: "stage", stage: "ch1/fig-lane" });
});

test("the plain address opens on the title scene, offering the auto save", () => {
    assert.deepEqual(from(""), { kind: "title", slot: "auto" });
    assert.deepEqual(from("?lang=ar"), { kind: "title", slot: "auto" }, "a parameter that is not about starting changes nothing");
});

test("the parameters weigh as before: ?new first, then a stage that exists, then a slot", () => {
    assert.deepEqual(from("?new&stage=ch1/fig-lane&slot=x"), { kind: "new" });
    assert.deepEqual(from("?stage=ch1/fig-lane&slot=x"), { kind: "stage", stage: "ch1/fig-lane" });
    assert.deepEqual(from("?stage=nowhere&slot=x"), { kind: "slot", slot: "x" }, "a stage that does not exist is passed over");
    assert.deepEqual(
        from("?stage=ch1/fig-lane", () => false),
        { kind: "title", slot: "auto" },
        "the build has no stages"
    );
    assert.deepEqual(from("?slot="), { kind: "title", slot: "auto" });
});
