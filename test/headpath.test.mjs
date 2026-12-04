// The way the head hops between places on the map: along the open routes, in landings a few tiles apart.
import assert from "node:assert/strict";
import test from "node:test";
import { MAP_AREAS } from "../src/places/index.ts";
import { along, headPath, smoothed } from "../src/ui/headPath.ts";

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

test("the smoothed way keeps its ends, has no sharp turns, and is measured along its length", () => {
    const path = headPath("house", "camp", ["start"]);
    const smooth = smoothed(path, 1.2);
    assert.deepEqual(smooth[0], path[0]);
    assert.deepEqual(smooth[smooth.length - 1], path[path.length - 1]);
    const way = along(smooth);
    assert.ok(way.length > 20, `${way.length.toFixed(1)} tiles`);
    assert.deepEqual(way.at(0), smooth[0]);
    assert.deepEqual(way.at(way.length), smooth[smooth.length - 1]);
    // a sample every tenth of a tile: the heading never turns more than a few degrees from one to the next
    let worst = 0;
    for (let i = 2; i < smooth.length; i += 1) {
        const a = Math.atan2(smooth[i - 1][1] - smooth[i - 2][1], smooth[i - 1][0] - smooth[i - 2][0]);
        const b = Math.atan2(smooth[i][1] - smooth[i - 1][1], smooth[i][0] - smooth[i - 1][0]);
        worst = Math.max(worst, Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))));
    }
    assert.ok(worst < 0.6, `the sharpest turn is ${((worst * 180) / Math.PI).toFixed(0)} degrees`);
});
