// The way the head hops between places on the map: along the open routes, in landings a few tiles apart.
import assert from "node:assert/strict";
import test from "node:test";
import { MAP_AREAS } from "../src/places/index.ts";
import { along, averaged, headPath, headRoute, nearest } from "../src/ui/headPath.ts";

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

test("the routes the head takes are the open ones, in order, and none when none joins the places", () => {
    const there = headRoute("house", "camp", ["start"]);
    assert.deepEqual(
        there.map((l) => l.route.id),
        ["house-crossroads", "crossroads-camp"]
    );
    assert.deepEqual(
        headRoute("camp", "house", ["start"]).map((l) => [l.route.id, l.back]),
        [
            ["crossroads-camp", true],
            ["house-crossroads", true]
        ]
    );
    assert.deepEqual(headRoute("house", "camp", []), []);
});

test("averaging rounds a corner off and keeps the ends, and a line is measured along its length", () => {
    const corner = [
        [0, 0],
        [1, 0],
        [2, 0],
        [3, 0],
        [3, 1],
        [3, 2],
        [3, 3]
    ];
    const round = averaged(corner, 2);
    assert.deepEqual(round[0], [0, 0]);
    assert.deepEqual(round[6], [3, 3]);
    assert.ok(round[3][0] < 3 && round[3][1] > 0, "the corner is cut");
    const way = along([
        [0, 0],
        [3, 4]
    ]);
    assert.equal(way.length, 5);
    assert.deepEqual(way.at(2.5), [1.5, 2]);
    assert.equal(nearest(corner, [2.9, 0.2]), 3);
});
