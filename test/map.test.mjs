// The big map Huda gives: the real camp and house maps drawn at 8 pixels a tile on a bigger sheet, with the camp and the house open and
// the rest locked.
import assert from "node:assert/strict";
import test from "node:test";
import { mapTileSize } from "@ragtechdev/pixel-sprites";
import { MAP_AREAS, SEA, WORLD, camp, courtyard, baseMap, seaMap } from "../src/places/index.ts";

test("the map is big, and only the camp and the house are open", () => {
    assert.ok(WORLD.width >= 40 && WORLD.height >= 24, `${WORLD.width} by ${WORLD.height} tiles`);
    assert.deepEqual(
        MAP_AREAS.filter((a) => a.open)
            .map((a) => a.id)
            .sort(),
        ["camp", "house"]
    );
    assert.ok(MAP_AREAS.filter((a) => !a.open).length >= 3, "other areas are locked");
});

test("the open places are the game's own maps, whole, so the map shows everything in them: tiles, things and tents", () => {
    for (const [id, map] of [
        ["house", courtyard()],
        ["camp", camp()]
    ]) {
        const area = MAP_AREAS.find((a) => a.id === id);
        const size = mapTileSize(map);
        assert.deepEqual([area.width, area.height], [size.width, size.height], id);
    }
    assert.ok(
        courtyard().buildings.some((b) => b.config.damage === "ruin"),
        "the ruined house is in the house map"
    );
    assert.ok(camp().tents.length >= 6, "the camp's tents are in the camp map");
});

test("every area is on the sheet, no open area overlaps another, and the ground and sea cover what they should", () => {
    for (const a of MAP_AREAS) assert.ok(a.x >= 0 && a.y >= 0 && a.x + a.width <= WORLD.width && a.y + a.height <= WORLD.height, a.id);
    const hit = (a, b) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
    for (const a of MAP_AREAS) for (const b of MAP_AREAS) if (a !== b && (a.open || b.open)) assert.ok(!hit(a, b), `${a.id} and ${b.id}`);
    const base = mapTileSize(baseMap);
    assert.deepEqual([base.width, base.height], [WORLD.width, WORLD.height]);
    const sea = mapTileSize(seaMap);
    assert.deepEqual([sea.width, sea.height], [SEA.width, SEA.height]);
    assert.ok(
        SEA.x + SEA.width >= WORLD.width && SEA.y <= 0 && SEA.y + SEA.height >= WORLD.height,
        "the sea runs off the sheet's edges, so only its shore shows"
    );
});
