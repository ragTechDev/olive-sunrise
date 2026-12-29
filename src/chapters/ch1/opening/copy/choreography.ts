// Copying the committee's map with Huda (docs/story/chapters/ch1/quests/Q-map.md): the two walk to her table and sit side by side, then work
// while the day goes by. The story keeps the time (`story.copying`, the clock); this moves the two of them and keeps them facing the table.
import { createMover, stepToward } from "@ragtechdev/pixel-engine";
import { TILE_SIZE } from "@ragtechdev/pixel-sprites";
import { COPY_SEAT_DROP, COPY_SEATS, COPY_WAY } from "../../../../places/index.ts";
import { STROLL_SPEED } from "../../../../world/constants.ts";
import { heroOpen } from "../../../../world/rooms.ts";
import { BLINK_EVERY, BLINK_SECONDS, STROKE_SECONDS } from "./tuning.ts";
import type { Runtime } from "../../../../world/runtime.ts";

/**
 * How one of them looks while they copy: the hand goes out and back with each stroke of the pencil and the eyes close for a moment now and
 * then. `seed` keeps the two from moving in step.
 */
export const scribbleLook = (time: number, seed: number) => ({
    armPose: Math.floor((time + seed * 0.31) / STROKE_SECONDS) % 2 ? "reach" : "work",
    eyePose: (time + seed * 1.7) % BLINK_EVERY < BLINK_SECONDS ? "closed" : "open"
});

/** If something holds them up for longer than this, they are put at their seats. */
const WALK_LIMIT = 6;

export const copyScene = (rt: Runtime, dt: number) => {
    const { story, hero } = rt;
    const huda = rt.mobs.find((m) => m.def.id === "huda")!;
    const nour = { x: COPY_SEATS.nour.x * TILE_SIZE, y: COPY_SEATS.nour.y * TILE_SIZE + COPY_SEAT_DROP };
    const hers = { x: COPY_SEATS.huda.x * TILE_SIZE, y: COPY_SEATS.huda.y * TILE_SIZE + COPY_SEAT_DROP };
    if (story.copying === "work") {
        // Side by side behind the table, facing the front of the room, and still.
        hero.step(dt, "down", () => false);
        huda.facing = "down";
        huda.moving = false;
        return;
    }
    rt.toTable += dt;
    if (rt.toTable > WALK_LIMIT) {
        rt.hero = createMover({ x: nour.x, y: nour.y, facing: "down", assist: 3 });
        huda.x = hers.x;
        huda.y = hers.y;
        huda.facing = "down";
        huda.moving = false;
        rt.toTable = 0;
        return void story.beginCopy();
    }
    // Both go by the open end of the table, then along behind it. Huda steps along first, to her seat; Nour follows to hers beside it.
    const way = { x: COPY_WAY.x * TILE_SIZE, y: COPY_WAY.y * TILE_SIZE };
    const hudaGoal = huda.y > hers.y + 4 ? way : hers;
    const h = stepToward(huda, hudaGoal, STROLL_SPEED * dt, huda.facing, 0);
    const hudaSeated = h.arrived && hudaGoal === hers;
    huda.moving = !hudaSeated;
    if (!h.arrived) {
        huda.x = h.x;
        huda.y = h.y;
        huda.facing = h.facing;
    }
    const goal = hero.y > nour.y + 4 ? way : nour;
    const n = stepToward(hero, goal, 1, hero.facing);
    if (!n.arrived || goal === way) {
        hero.step(dt, n.facing, (box) => heroOpen(rt, box));
        return;
    }
    hero.step(dt, "down", () => false);
    if (hudaSeated) {
        huda.facing = "down";
        rt.toTable = 0;
        story.beginCopy();
    }
};
