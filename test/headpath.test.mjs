// The way the head hops between places on the map: along the open routes, in landings a few tiles apart.
import assert from "node:assert/strict";
import test from "node:test";
import { MAP_AREAS } from "../src/places/index.ts";
import { headPath, landings } from "../src/ui/headPath.ts";

const centre = (id) => {
    const a = MAP_AREAS.find((m) => m.id === id);
    return [a.x + a.width / 2, a.y + a.height / 2];
};

test("the head goes from the middle of one place to the middle of the other, along the open routes", () => {
    const path = headPath("house", "camp", ["start"]);
    assert.deepEqual(path[0], centre("house"));
    assert.deepEqual(path[path.length - 1], centre("camp"));
    assert.ok(path.length > 10, "it follows the winding way, not a straight line");
    const back = headPath("camp", "house", ["start"]);
    assert.deepEqual(back[0], centre("camp"));
    assert.deepEqual(back[back.length - 1], centre("house"));
});

test("with no open way between two places, it goes straight", () => {
    assert.deepEqual(headPath("house", "camp", []), [centre("house"), centre("camp")]);
});

test("landings are a stride apart, and the first and last points are always landings", () => {
    const path = headPath("house", "camp", ["start"]);
    const stops = landings(path, 2.5);
    assert.deepEqual(stops[0], path[0]);
    assert.deepEqual(stops[stops.length - 1], path[path.length - 1]);
    assert.ok(stops.length > 8 && stops.length < path.length);
    for (let i = 1; i < stops.length - 1; i += 1) {
        const d = Math.hypot(stops[i][0] - stops[i - 1][0], stops[i][1] - stops[i - 1][1]);
        assert.ok(d >= 1 && d <= 14, `hop ${i} is ${d.toFixed(1)} tiles`);
    }
});
