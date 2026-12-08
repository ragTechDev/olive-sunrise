// Salma comes out of the yellow door at the east end of the lane, hurries over to Nour as she comes near, and, once they have talked and she has
// said goodbye, goes back in. The story keeps the stage (`story.salma`); this moves her.
import { stepToward } from "@ragtechdev/pixel-engine";
import { TILE_SIZE } from "@ragtechdev/pixel-sprites";
import { SALMA_DOOR } from "../../../../places/index.ts";
import { RUN_SPEED, STROLL_SPEED } from "../../../../world/constants.ts";
import { heroOpen } from "../../../../world/rooms.ts";
import type { Runtime } from "../../../../world/runtime.ts";

/** Seconds she waits in the doorway before she steps out. */
const PAUSE = 0.8;
/** How close to Nour, in pixels, she starts to hurry. */
const HURRY = 6 * TILE_SIZE;
/** Her feet in the doorway: she steps out of it. */
const DOOR = { x: SALMA_DOOR.x * TILE_SIZE, y: SALMA_DOOR.y * TILE_SIZE - 4 };

export const salmaScene = (rt: Runtime, dt: number) => {
    const { story, hero } = rt;
    const stage = story.salma;
    if (!stage) return;
    const salma = (rt.salma ??= { x: DOOR.x, y: DOOR.y, facing: "down", t: 0, moving: false });
    salma.t += dt;
    hero.step(dt, null, (box) => heroOpen(rt, box));
    if (stage === "emerge") {
        // The yellow door opens on her, and she stands in it a moment, looking down the lane.
        salma.moving = false;
        if (salma.t >= PAUSE) story.salmaWalks();
        return;
    }
    // She walks straight to Nour, and goes faster as she comes up to her; she stops beside her, on whichever side is nearer.
    const side = salma.x < hero.x ? -1 : 1;
    const goal = stage === "walk" ? { x: hero.x + side * TILE_SIZE, y: hero.y } : DOOR;
    const far = Math.hypot(goal.x - salma.x, goal.y - salma.y);
    const speed = stage === "walk" && far < HURRY ? RUN_SPEED : STROLL_SPEED * 1.6;
    const step = stepToward(salma, goal, speed * dt, salma.facing, 0);
    salma.moving = !step.arrived;
    if (!step.arrived) {
        salma.x = step.x;
        salma.y = step.y;
        salma.facing = step.facing;
        return;
    }
    if (stage === "walk") {
        salma.facing = side < 0 ? "right" : "left";
        hero.step(dt, side < 0 ? "left" : "right", () => false);
        story.salmaHere();
    } else if (stage === "leave") {
        // Back through the door.
        rt.salma = undefined;
        story.salmaLeft();
    }
};
