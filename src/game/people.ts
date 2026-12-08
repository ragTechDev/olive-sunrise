// The people of the world: how each looks right now, the father's walk into the tent, and the neighbours' strolling. Matches
// `docs/characters/`, and the schedules in `src/npcs/`.
import { createWanderer, stepToward, type Wanderer } from "@ragtechdev/pixel-engine";
import { editMap, tentBox, tentFootprint, TILE_SIZE } from "@ragtechdev/pixel-sprites";
import { SUNSET } from "../content/ch1/opening/clock.ts";
import { homeFrom, type Roam } from "../npcs/index.ts";
import { AID, FATHER_PATH } from "../places/index.ts";
import { FATHER_SPEED, RUN_SPEED, STROLL_SPEED, feetOf, overlap } from "./constants.ts";
import { planOf } from "./plan.ts";
import { intoSea, open } from "./rooms.ts";
import type { Runtime } from "./runtime.ts";
import type { Mob } from "./types.ts";

/** How a person looks right now: their own look, in the pose of their idle loop (Mother holds out the newspaper until Nour takes it). */
export const lookOf = (rt: Runtime, m: Mob): object => {
    if (m.def.id === "mother" && rt.story.newspaperWith === "mother") return { ...m.def.look, armPose: "reach", emote: "question" };
    // Huda copying the map: her hands at work on the table.
    if (m.def.id === "huda" && rt.story.copying === "work") return { ...m.def.look, armPose: "work" };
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

/** The area each wanderer keeps to now, to notice when a rule of the schedule moves them to another. */
const keeping = new WeakMap<Wanderer, Roam>();

const wandererFor = (rt: Runtime, m: Mob, roam: Roam): Wanderer => {
    const { run } = m.def;
    const wanderer = createWanderer({
        area: roam,
        cell: TILE_SIZE,
        speed: run ? RUN_SPEED : STROLL_SPEED,
        random: rt.chance,
        wait: m.wait,
        facing: m.facing,
        rest: run ? [0.2, 1] : [1.5, 5.5],
        bump: run ? [0.2, 0.6] : [0.6, 1.6]
    });
    keeping.set(wanderer, roam);
    return wanderer;
};

/** The people of the camp: a stroll (or a run) for those whose schedule gives them an area to keep to, standing still for the rest. */
export function createWanderers(rt: Runtime): Map<Mob, Wanderer> {
    const wanderers = new Map<Mob, Wanderer>();
    for (const m of rt.mobs) {
        const { roam } = planOf(rt, m.def);
        if (roam) wanderers.set(m, wandererFor(rt, m, roam));
    }
    return wanderers;
}

/** The family's table, laid with what Nour brought home: a pot and a flatbread appear beside the teapot. Once. */
export const layTable = (rt: Runtime) => {
    if (rt.tableSet || !rt.story.tableFilled) return;
    rt.tableSet = true;
    const tent = rt.maps.tent;
    const next = editMap(tent, {
        add: [
            { id: "cooking_pot", x: 4, y: 2 },
            { id: "bread", x: 6, y: 2 }
        ]
    });
    rt.maps.tent = next;
    if (rt.place === "tent") rt.map = next;
};

/** Whether someone is at the give-out (Dalia or one of the queue) while it is open: they stand where they are put, not stroll. */
const atAid = (rt: Runtime, m: Mob) => rt.aidSet && (m.def.id === "dalia" || AID.queue.some((q) => q.id === m.def.id));

/**
 * The give-out opens: Dalia goes behind the table and the queue comes out of their tents, each facing it. When it closes they go back to where they
 * were. Run every frame; it does nothing while the give-out is as it was.
 */
export const arrangeAid = (rt: Runtime) => {
    const open = rt.story.aidOpen;
    if (open === rt.aidSet) return;
    rt.aidSet = open;
    const put = (id: string, x: number, y: number, facing: Mob["facing"]) => {
        const m = rt.mobs.find((n) => n.def.id === id);
        if (!m) return;
        m.x = x * TILE_SIZE;
        m.y = y * TILE_SIZE;
        m.facing = facing;
        m.moving = false;
    };
    if (open) {
        put("dalia", AID.dalia.x, AID.dalia.y, AID.dalia.facing);
        for (const q of AID.queue) put(q.id, q.x, q.y, "left");
    } else {
        for (const id of ["dalia", ...AID.queue.map((q) => q.id)]) {
            const def = rt.mobs.find((n) => n.def.id === id)?.def;
            if (def) put(id, def.x, def.y, def.facing);
        }
    }
};

/** How long after their schedule's first hour for going home the last of them sets out, in hours. */
const GO_HOME_SPREAD = 0.45;
/** How fast they walk home, in pixels a second: a little quicker than a stroll. */
const HOME_SPEED = 24;

/** When this person sets out for home: spread over the evening by who they are. */
const leavesAt = (m: Mob): number => {
    let h = 0;
    for (const c of m.def.id) h = (h * 31 + c.charCodeAt(0)) % 97;
    return homeFrom(m.def.schedule) + (h / 97) * GO_HOME_SPREAD;
};

/** The tent each person goes home to (the one nearest where they live), as the point in front of its door and the doorway itself. */
const homes = new WeakMap<Mob, { front: { x: number; y: number }; door: { x: number; y: number } }>();
const homeOf = (rt: Runtime, m: Mob) => {
    let home = homes.get(m);
    if (!home) {
        let best: { x: number; y: number; width: number; from: number; to: number; height: number } | undefined;
        let far = Infinity;
        for (const t of rt.maps.camp.tents) {
            const size = tentBox(t.config);
            const row = tentFootprint(t.config)[size.height - 1]!;
            const from = row.indexOf("D");
            if (from < 0) continue;
            const near = Math.hypot(t.x + size.width / 2 - m.def.x, t.y + size.height - m.def.y);
            if (near < far) {
                far = near;
                best = { x: t.x, y: t.y, width: size.width, from, to: row.lastIndexOf("D") + 1, height: size.height };
            }
        }
        const t = best ?? { x: m.def.x, y: m.def.y, width: 1, from: 0, to: 1, height: 1 };
        const centre = (t.x + (t.from + t.to) / 2) * TILE_SIZE - TILE_SIZE / 2;
        home = { front: { x: centre, y: (t.y + t.height) * TILE_SIZE + 4 }, door: { x: centre, y: (t.y + t.height - 1) * TILE_SIZE } };
        homes.set(m, home);
    }
    return home;
};

/** Who has got to the ground in front of their door. */
const reached = new WeakSet<Mob>();

/** Whether this person is on the way home now (so they do not stroll). */
export const goingHome = (rt: Runtime, m: Mob): boolean =>
    m.def.place === "camp" && !m.home && !!planOf(rt, m.def).home && rt.story.clock.hour >= leavesAt(m);

/**
 * The evening: from six the people of the camp go home to their tents one by one, walking to the front of the tent and in at its door, and by
 * sunset all are in. In the morning they are out again where they live. Run every frame.
 */
export const evening = (rt: Runtime, dt: number) => {
    const hour = rt.story.clock.hour;
    for (const m of rt.mobs) {
        if (m.def.place !== "camp") continue;
        const out = !planOf(rt, m.def).indoors || rt.story.aidOpen;
        if (hour < homeFrom(m.def.schedule) - 0.1) {
            // A new day: they are out again where they live.
            reached.delete(m);
            if (m.home) {
                m.home = false;
                m.x = m.def.x * TILE_SIZE;
                m.y = m.def.y * TILE_SIZE;
                m.facing = m.def.facing;
            }
            continue;
        }
        if (m.home || !out) continue;
        // Where she cannot see them, or when the sun has set, they are home.
        if (hour >= SUNSET && (rt.place !== "camp" || !(m.talking || rt.story.busy))) {
            m.home = true;
            continue;
        }
        if (rt.place !== "camp" || !goingHome(rt, m) || m.talking || rt.story.busy) continue;
        const { front, door } = homeOf(rt, m);
        // To the ground in front of the door, then up and in.
        const at = reached.has(m) ? door : front;
        const next = stepToward(m, at, HOME_SPEED * dt, m.facing, 0);
        m.facing = next.facing;
        m.moving = !next.arrived;
        if (next.arrived) {
            if (at === door) {
                m.home = true;
                m.moving = false;
                reached.delete(m);
            } else reached.add(m);
            continue;
        }
        m.x = next.x;
        m.y = next.y;
    }
};

/** One frame of a neighbour's stroll, always facing Nour while she talks to them. */
export const wander = (rt: Runtime, wanderers: Map<Mob, Wanderer>, m: Mob, dt: number) => {
    const roam = planOf(rt, m.def).roam;
    let wanderer = wanderers.get(m);
    // A rule of the schedule gives them somewhere else to keep to: they take it up from where they stand.
    if (roam && (!wanderer || keeping.get(wanderer) !== roam)) wanderers.set(m, (wanderer = wandererFor(rt, m, roam)));
    if (!roam || !wanderer) return;
    if (rt.place !== "camp" || goingHome(rt, m)) return;
    if (atAid(rt, m)) {
        wanderer.stop();
        m.moving = false;
        if (m.talking && !rt.story.busy) m.talking = false;
        return;
    }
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
