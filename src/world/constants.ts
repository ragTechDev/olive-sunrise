import type { Box } from "@ragtechdev/pixel-sprites";
import type { Direction } from "@ragtechdev/pixel-engine";
import type { View } from "./types.ts";

/**
 * The picture's size in game pixels when nothing says otherwise: 10 by 9 tiles, the resolution of a classic handheld's screen. A real
 * window gets a view that fits it (the engine's `fitWindow`).
 */
export const VIEW: View = { width: 160, height: 144 };

/** How fast the father walks in, in pixels a second; and how fast a neighbour strolls and a child runs. */
export const FATHER_SPEED = 34;
export const STROLL_SPEED = 16;
/** Seconds the + and the picture float over Nour's head as something joins her bag. */
export const GAIN_SECONDS = 1.4;
export const RUN_SPEED = 44;
/** Seconds the map takes to pass from Huda's hand to Nour's. */
export const HANDOFF = 0.9;
/** Seconds the map takes to fade out over the icon's place, before the icon fades in. */
export const MAP_FADE = 0.25;
export const ACTIONS = ["a", "b", "start", "up", "down", "left", "right"] as const;
/** Seconds she works at a pile of rubble while it shrinks. */
export const WORK_SECONDS = 2.4;
/**
 * How far in front of their feet the hero reaches, in pixels: a near point and a far one, so a thing is found whether they stand flush
 * against it or a step away.
 */
export const REACH = [4, 12] as const;

/** Whether a look is on its feet: anyone sitting or lying is held by the point they rest on, not by their feet. */
export const standing = (look: object): boolean => ((look as { bodyPose?: string }).bodyPose ?? "stand") === "stand";
/** The feet of someone standing at a tile's corner (x, y): the same box as the hero's. */
export const feetOf = (x: number, y: number): Box => ({ x: x + 3, y: y + 12, width: 10, height: 4 });
/** What a person blocks: their feet, or, sitting on the floor, the place they sit (Rana on the rug), where the picture is drawn. It is as wide as the picture (a little over, since Nour's feet are narrower than she is), so Nour's picture never lies over theirs. */
export const blocker = (m: { x: number; y: number; def: { rest?: { x: number; y: number }; look: object } }): Box =>
    standing(m.def.look) || !m.def.rest
        ? feetOf(m.x, m.y)
        : { x: m.x + m.def.rest.x - 12, y: m.y + m.def.rest.y - 6, width: 24, height: 6 };
export const overlap = (a: Box, b: Box) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
export const turnedAway: Record<Direction, Direction> = { up: "down", down: "up", left: "right", right: "left" };

/** A small repeatable random number generator, so the people of the camp wander the same way in every test. */
export const random = (seed: number) => () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
