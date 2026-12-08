// How long one frame takes to draw while Nour walks through the camp with everyone about. A frame has about 16 ms at 60 a second; if this fails, the camp has
// outgrown the way it is drawn (more people, more shadows): the next thing to try is drawing only what is on screen, not another machine.
// The canvas is a stand-in that does nothing, so this times the game's own work (posing the people, sorting, shadows), not the browser's.
import assert from "node:assert/strict";
import test from "node:test";

class Pixels {
    constructor(width, height) {
        this.data = new Uint8ClampedArray(width * height * 4);
    }
}
globalThis.OffscreenCanvas = class {
    constructor(width, height) {
        this.width = width;
        this.height = height;
    }
    getContext() {
        return { createImageData: (w, h) => new Pixels(w, h), putImageData() {} };
    }
};
const nothing = () => {};
const canvas = new Proxy({}, { get: (t, k) => (k in t ? t[k] : nothing), set: (t, k, v) => ((t[k] = v), true) });

const { createWorld } = await import("../src/world/index.ts");
const { goTo, outside } = await import("./helpers.mjs");

test("a frame of the camp, with Nour walking through its people, is drawn well inside the time it has", async () => {
    const w = createWorld();
    w.warmCamp();
    // The rest of the sea's pictures are made between the browser's other work, and the opening waits for them.
    while (!w.campReady()) await new Promise((resolve) => setTimeout(resolve, 5));
    outside(w);
    goTo(w, 20, 9);
    w.game.input.press("right");
    const times = [];
    for (let i = 0; i < 400; i += 1) {
        w.game.advance(1 / 60);
        // The processor's time, not the clock's: the other test files run beside this one, and a clock would count the time it spent waiting its turn.
        const from = process.cpuUsage();
        w.game.render(canvas);
        const used = process.cpuUsage(from);
        times.push((used.user + used.system) / 1000);
    }
    w.game.input.release("right");
    // The first frames fill the caches; judge the rest.
    const settled = times.slice(20).sort((a, b) => a - b);
    const at = (p) => settled[Math.floor(settled.length * p)];
    const note = `median ${at(0.5).toFixed(1)} ms, 95th ${at(0.95).toFixed(1)} ms, 99th ${at(0.99).toFixed(1)} ms`;
    // Generous, because the other test files run beside this one and a busy machine slows it; a frame that is really too slow
    // (the crowd's shadows once took 9 ms or more every frame) is well over these.
    assert.ok(at(0.5) < 6, `an ordinary frame takes under 6 ms (${note})`);
    assert.ok(at(0.95) < 12, `nearly every frame takes under 12 ms (${note})`);
});
