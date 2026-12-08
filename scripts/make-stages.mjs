// Makes the ready-made stages in dev/stages/: a saved game for a moment of the story, played headlessly with real input, so a stage can be opened
// with `?stage=name` without replaying the day. Run it again (`pnpm stages`) after a change to the story or to what a save holds.
import { mkdirSync, writeFileSync } from "node:fs";
import { createWorld } from "../src/world/index.ts";
import { reachYard } from "../test/helpers.mjs";

const out = new URL("../dev/stages/", import.meta.url);
mkdirSync(out, { recursive: true });

/** Nour has just arrived in Fig Lane, with the map and the favours behind her, the pencil back with Amal, and the lane ahead. */
const figLane = createWorld();
reachYard(figLane);
for (let i = 0; i < 120; i += 1) figLane.game.advance(1 / 60);
const text = figLane.save();
if (!text) throw new Error("not a quiet moment to keep the game in Fig Lane");
writeFileSync(new URL("fig-lane.json", out), `${JSON.stringify(JSON.parse(text), null, 2)}\n`);
console.log("wrote dev/stages/fig-lane.json");
