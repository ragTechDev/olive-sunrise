import assert from "node:assert/strict";
import test from "node:test";
import { buildAvatar, resolveAvatarConfig } from "@ragtechdev/pixel-sprites";
import { SALMA_LOOK } from "../src/npcs/index.ts";
import { NOUR_LOOK } from "../src/player/index.ts";

const faces = ["front", "back", "left", "right"];
const poses = ["neutral", "left", "right"];
const paint = (r) => [...r.px].map((i) => r.colors[i]).join();

test("every look builds in every direction and step of the walk, and keeps what was asked for", () => {
    for (const look of [NOUR_LOOK, SALMA_LOOK]) {
        const resolved = resolveAvatarConfig(look);
        assert.equal(resolved.hairAccessory, "headscarf");
        assert.equal(resolved.sleeveLength, "long", "long sleeves");
        assert.notEqual(resolved.shoeStyle, "none");
        for (const headOrientation of faces)
            for (const legPose of poses) {
                const r = buildAvatar({ ...look, headOrientation, legPose });
                assert.ok(r.width > 0 && r.height > 0);
            }
    }
});

test("Nour is in trousers and a loose tunic, Salma in a long dress, and they do not look alike", () => {
    const nour = resolveAvatarConfig(NOUR_LOOK);
    assert.equal(nour.bottomStyle, "pants");
    assert.equal(nour.topLength, "tunic");
    assert.equal(nour.tuck, "untucked");
    const salma = resolveAvatarConfig(SALMA_LOOK);
    assert.equal(salma.tuck, "onePiece");
    assert.equal(salma.bottomLength, "floor");
    assert.notEqual(paint(buildAvatar(NOUR_LOOK)), paint(buildAvatar(SALMA_LOOK)));
});

test("a headscarf covers the hair, so the hair colour does not show", () => {
    assert.equal(paint(buildAvatar({ ...NOUR_LOOK, hairColor: "black" })), paint(buildAvatar({ ...NOUR_LOOK, hairColor: "blonde" })));
});
