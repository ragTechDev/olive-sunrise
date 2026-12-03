import assert from "node:assert/strict";
import test from "node:test";
import { faviconRaster } from "../src/favicon.ts";

test("the favicon is the olive and the leaf on one 16 by 16 grid", () => {
    const r = faviconRaster();
    assert.equal(r.width, 16);
    assert.equal(r.height, 16);
    const painted = [...r.px].filter((i) => i !== 0).length;
    assert.ok(painted > 60, "both icons are drawn");
    assert.ok(r.colors.length > 6, "the olive's greens and the leaf's greys are both there");
});
