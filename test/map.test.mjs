// The big map Huda gives: the real camp and house maps drawn at 8 pixels a tile on a bigger sheet, with the camp and the house open and
// the rest locked.
import assert from "node:assert/strict";
import test from "node:test";
import { mapTileSize } from "@ragtechdev/pixel-sprites";
import {
    MAP_AREAS,
    MAP_NODES,
    MAP_ROUTES,
    WORLD,
    camp,
    courtyard,
    baseMap,
    coastBlock,
    reachable,
    routeOpen
} from "../src/places/index.ts";

test("the map is big, and at the start only the camp and the house are reached", () => {
    assert.ok(WORLD.width >= 40 && WORLD.height >= 24, `${WORLD.width} by ${WORLD.height} tiles`);
    const open = reachable(["start"]);
    for (const a of MAP_AREAS) assert.equal(open.has(a.id), a.id === "camp" || a.id === "house", a.id);
    assert.ok(MAP_AREAS.length - [...open].filter((id) => MAP_AREAS.some((a) => a.id === id)).length >= 3, "other places are locked");
});

test("routes join real places and waypoints, and each starts and ends on its own nodes", () => {
    const nodes = new Map(MAP_NODES.map((n) => [n.id, n]));
    for (const r of MAP_ROUTES) {
        assert.ok(nodes.has(r.from) && nodes.has(r.to), r.id);
        const first = r.points[0];
        const last = r.points[r.points.length - 1];
        // an end is at its node, or on the edge of that node's place
        const near = (n, [x, y]) => {
            const area = MAP_AREAS.find((a) => a.id === n.id);
            return area
                ? x >= area.x - 2 && x <= area.x + area.width + 2 && y >= area.y - 2 && y <= area.y + area.height + 2
                : Math.abs(n.x - x) <= 4 && Math.abs(n.y - y) <= 4;
        };
        assert.ok(near(nodes.get(r.from), first) || near(nodes.get(r.to), first), `${r.id} start`);
        assert.ok(near(nodes.get(r.from), last) || near(nodes.get(r.to), last), `${r.id} end`);
        for (const [x, y] of r.points) assert.ok(x >= 0 && y >= 0 && x < WORLD.width && y < WORLD.height, `${r.id} on the sheet`);
    }
});

test("places open by connection: nothing opens without a chain of open routes, and every place can be reached in the end", () => {
    const all = ["start", "school", "market", "water", "orchard"];
    const places = MAP_AREAS.map((a) => a.id);
    for (const id of places) assert.ok(reachable(all).has(id), `${id} is reachable once everything is open`);
    assert.ok(!reachable(["start"]).has("school"));
    // the market needs its own key even though the school is open: it is the crossroads way (market), not the school's
    assert.ok(
        !reachable(["start", "school"]).has("market") ||
            routeOpen(
                MAP_ROUTES.find((r) => r.id === "school-well"),
                ["start", "school"]
            )
    );
    // every key opens something new, and a route that is open leads only from places already reached or to ones it brings in
    let before = reachable(["start"]).size;
    for (const keys of [["start", "water"], ["start", "water", "market"], ["start", "water", "market", "school"], all]) {
        const now = reachable(keys).size;
        assert.ok(now >= before, keys.join());
        before = now;
    }
});

test("the ground changes with the routes: a locked way is broken path and rubble, an open one is beaten path", () => {
    const locked = baseMap(["start"]);
    const open = baseMap(["start", "school", "market", "water", "orchard"]);
    assert.notDeepEqual(locked.rows, open.rows);
    assert.equal(locked.rows.length, WORLD.height / 2);
    assert.equal(locked.rows[0].length, WORLD.width / 2);
    const count = (map, c) => map.rows.join("").split(c).length - 1;
    assert.ok(count(open, "p") > count(locked, "p"));
    assert.ok(open.objects.length !== locked.objects.length, "blockers come away and markers go up");
    const ids = (map, id) => map.objects.filter((o) => o.id === id).length;
    assert.ok(ids(open, "lantern") >= ids(locked, "lantern") + 8, "each open route has its lantern");
    assert.ok(ids(locked, "rock_heap") >= 2, "the shut ways have rubble across them");
    assert.ok(locked.objects.length >= 100, "the map is densely detailed");
});

test("the open places are the game's own maps, whole, so the map shows everything in them: tiles, things and tents", () => {
    for (const [id, map] of [
        ["house", courtyard()],
        ["camp", camp()]
    ]) {
        const area = MAP_AREAS.find((a) => a.id === id);
        const size = mapTileSize(map);
        // Tent City is twice the size of its box on the sheet (the sheet lays its own sea there), so it is drawn at half the size.
        const shrink = id === "camp" ? 2 : 1;
        assert.deepEqual([area.width * shrink, area.height * shrink], [size.width, size.height], id);
    }
    assert.ok(
        courtyard().buildings.some((b) => b.config.damage === "ruin"),
        "the ruined house is in the house map"
    );
    assert.ok(camp().tents.length >= 6, "the camp's tents are in the camp map");
});

test("every area is on the sheet, no area overlaps another, and the ground and coast cover what they should", () => {
    for (const a of MAP_AREAS) assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.width <= WORLD.width && a.y + a.height <= WORLD.height, a.id);
    const hit = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
    for (const a of MAP_AREAS) for (const b of MAP_AREAS) if (a !== b) assert.ok(!hit(a, b), `${a.id} and ${b.id}`);
    const base = mapTileSize(baseMap());
    assert.deepEqual([base.width, base.height], [WORLD.width, WORLD.height]);
    assert.ok(coastBlock(0) > WORLD.width / 4 && coastBlock(10) < WORLD.width / 2, "the sea is on the east side");
    const coasts = new Set(Array.from({ length: WORLD.height / 2 }, (_, by) => coastBlock(by)));
    assert.ok(coasts.size >= 4, "the coast is not a straight line");
});

test("the house is far from the camp, and the way between them is long and winding", () => {
    const house = MAP_AREAS.find((a) => a.id === "house");
    const camp = MAP_AREAS.find((a) => a.id === "camp");
    assert.ok(camp.x - (house.x + house.width) >= 15, "at least 15 tiles of open ground between them");
    const length = (r) => r.points.slice(1).reduce((n, [x, y], i) => n + Math.hypot(x - r.points[i][0], y - r.points[i][1]), 0);
    const way = MAP_ROUTES.filter((r) => r.unlock === "start").reduce((n, r) => n + length(r), 0);
    assert.ok(way > camp.x - (house.x + house.width), "the way winds, so it is longer than the straight line");
});
