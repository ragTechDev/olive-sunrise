// The world as code, split by what it does: `runtime` (what it is made of), `rooms` (where things can walk and the doors), `people`, `interact` (what A does),
// `scene` (one frame), `draw` (the picture) and `world` (which puts them together).
export { VIEW } from "./constants.ts";
export { createWorld } from "./world.ts";
export type { View, World } from "./types.ts";
