// The people of the world: how each looks right now, the father's walk into the tent, and the neighbours' strolling. Matches
// `docs/characters/`.
import { createWanderer, stepToward, type Wanderer } from "@ragtechdev/pixel-engine";
import { TILE_SIZE } from "@ragtechdev/pixel-sprites";
import { FATHER_PATH } from "../places/index.ts";
import { FATHER_SPEED, RUN_SPEED, STROLL_SPEED, feetOf, overlap } from "./constants.ts";
import { intoSea, open } from "./rooms.ts";
import type { Runtime } from "./runtime.ts";
import type { Mob } from "./types.ts";

/** How a person looks right now: their own look, in the pose of their idle loop (Mother holds out the newspaper until Nour takes it). */
export const lookOf = (rt: Runtime, m: Mob): object => {
    if (m.def.id === "mother" && rt.story.newspaperWith === "mother") return { ...m.def.look, armPose: "reach", emote: "question" };
    const idle = m.def.idle;
    if (!idle || m.moving) return m.def.look;
    const at = Math.floor((rt.time * 1000) / idle.ms + m.def.x * 3 + m.def.y) % idle.frames.length;
    return { ...m.def.look, ...idle.frames[at] };
};

/** The father's walk into the tent: to the next point of the path and, at the last, facing the mother. */
export const fatherWalks = (rt: Runtime, dt: number) => {
    const { father, hero, story } = rt;
    const goal = FATHER_PATH[rt.fatherStep];
    if (!goal) {
        father.facing = "up";
        father.moving = false;
        return void story.fatherArrived();
    }
    const next = stepToward(father, goal, FATHER_SPEED * dt, father.facing, 0);
    if (next.arrived) {
        rt.fatherStep += 1;
        return;
    }
    father.facing = next.facing;
    // He does not walk through Nour: if she is in his way he waits where he is.
    if (overlap(feetOf(next.x, next.y), hero.feet)) {
        father.moving = false;
        return;
    }
    father.moving = true;
    father.x = next.x;
    father.y = next.y;
};

/** The people of the camp: a stroll (or a run) for those with an area to keep to, standing still for the rest. */
export function createWanderers(rt: Runtime): Map<Mob, Wanderer> {
    const wanderers = new Map<Mob, Wanderer>();
    for (const m of rt.mobs) {
        const { roam, run } = m.def;
        if (!roam) continue;
        wanderers.set(
            m,
            createWanderer({
                area: roam,
                cell: TILE_SIZE,
                speed: run ? RUN_SPEED : STROLL_SPEED,
                random: rt.chance,
                wait: m.wait,
                facing: m.facing,
                rest: run ? [0.2, 1] : [1.5, 5.5],
                bump: run ? [0.2, 0.6] : [0.6, 1.6]
            })
        );
    }
    return wanderers;
}

/** One frame of a neighbour's stroll, always facing Nour while she talks to them. */
export const wander = (rt: Runtime, wanderers: Map<Mob, Wanderer>, m: Mob, dt: number) => {
    const wanderer = wanderers.get(m);
    if (!wanderer || rt.place !== "camp") return;
    if (m.talking || rt.story.busy) {
        wanderer.stop();
        m.moving = false;
        if (!rt.story.busy) m.talking = false;
        return;
    }
    wanderer.face(m.facing);
    const at = wanderer.update(dt, { x: m.x, y: m.y }, (next) => {
        const box = feetOf(next.x, next.y);
        // Nobody walks into Nour. But if she has just come out of a tent on top of them, they may step away from her, or both would be stuck.
        const apart = (x: number, y: number) => Math.hypot(x - rt.hero.x, y - rt.hero.y);
        const awayFromHer = overlap(feetOf(m.x, m.y), rt.hero.feet) && apart(next.x, next.y) > apart(m.x, m.y);
        return open(rt, box, m) && (!overlap(box, rt.hero.feet) || awayFromHer);
    });
    // The tide may have come in over their feet: they step back to its edge.
    m.x = at.x - Math.max(0, Math.ceil(intoSea(rt, feetOf(at.x, at.y))));
    m.y = at.y;
    m.facing = wanderer.facing;
    m.moving = wanderer.moving;
};
