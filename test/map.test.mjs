// The big map Huda gives: a world built from the kit, with the camp and the house open and the rest locked.
import assert from "node:assert/strict";
import test from "node:test";
import { mapTileSize } from "@ragtechdev/pixel-sprites";
import { MAP_AREAS, overviewMap } from "../src/maps.ts";

test("the map is big, and only the camp and the house are open", () => {
    const size = mapTileSize(overviewMap);
    assert.ok(size.width >= 40 && size.height >= 24, `${size.width} by ${size.height} tiles`);
    assert.deepEqual(MAP_AREAS.filter((a) => a.open).map((a) => a.id).sort(), ["camp", "house"]);
    assert.ok(MAP_AREAS.filter((a) => !a.open).length >= 3, "other areas are locked");
});

test("every area is on the map, and no open area overlaps another", () => {
    const size = mapTileSize(overviewMap);
    for (const a of MAP_AREAS) assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.width <= size.width && a.y + a.height <= size.height, a.id);
    const hit = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
    for (const a of MAP_AREAS) for (const b of MAP_AREAS) if (a !== b && (a.open || b.open)) assert.ok(!hit(a, b), `${a.id} and ${b.id}`);
});

test("the camp is marked with a small tent and the house with a small ruin", () => {
    assert.ok(overviewMap.tents.length >= 1 && overviewMap.tents.every((t) => t.config.size === 3));
    assert.ok(overviewMap.buildings.some((b) => b.config.damage === "ruin"));
});
