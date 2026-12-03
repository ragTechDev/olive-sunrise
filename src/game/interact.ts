// What A does: speak to someone, speak to the kettle, or clear a pile of rubble; and Nour walking to her mother to take the newspaper.
import { stepToward, createMover } from "@ragtechdev/pixel-engine";
import { editMap, queryCell, TILE_SIZE, type PlacedObject } from "@ragtechdev/pixel-sprites";
import { HEAP } from "../places/index.ts";
import { linesFor } from "../story/index.ts";
import { PULSE, REACH, turnedAway } from "./constants.ts";
import { here, heroOpen, setMap } from "./rooms.ts";
import type { Runtime } from "./runtime.ts";
import type { Mob } from "./types.ts";

/** The pile of rubble that covers a tile, if there is one. */
const pileAt = (rt: Runtime, tx: number, ty: number): PlacedObject | undefined =>
    rt.map.objects.find((o) => o.id === "rock_pile" && tx >= o.x && tx < o.x + 2 && ty >= o.y && ty < o.y + 2);

/** Clears the pile of rubble that covers a tile, if there is one: the pile goes, and one piece joins the sorted heap by the wall. */
const clear = (rt: Runtime, tx: number, ty: number): boolean => {
    const pile = pileAt(rt, tx, ty);
    if (!pile) return false;
    const { map } = rt;
    const heap = map.objects.find((o) => o.id === "rock_heap" && o.x === HEAP.x && o.y === HEAP.y);
    setMap(
        rt,
        editMap(map, {
            remove: [{ id: "rock_pile", x: pile.x, y: pile.y }, ...(heap ? [{ id: "rock_heap" as const, x: HEAP.x, y: HEAP.y }] : [])],
            add: [{ id: "rock_heap", x: HEAP.x, y: HEAP.y, count: (heap?.count ?? 0) + 1 }]
        })
    );
    rt.pulse = { x: pile.x, y: pile.y, left: PULSE };
    return true;
};

/** The person whose tile covers a point, if anyone. */
const personAt = (rt: Runtime, px: number, py: number): Mob | undefined =>
    here(rt).find((m) => px >= m.x && px < m.x + TILE_SIZE && py >= m.y + 2 && py < m.y + TILE_SIZE + 2);

const speakTo = (rt: Runtime, m: Mob) => {
    const { story, toss, hero } = rt;
    m.talking = true;
    m.facing = turnedAway[hero.facing];
    if (m.def.id === "huda" && story.phase === "errand") return void story.huda();
    // Yousef is handed Huda's kettle: it flies from Nour to him.
    if (m.def.id === "yousef" && story.yousef()) return void toss.start("kettle", { x: hero.x, y: hero.y }, { x: m.x, y: m.y });
    // Her mother holds out the newspaper: it flies from her hands to Nour's.
    if (m.def.id === "mother" && story.takePamphlet())
        return void toss.start("newspaper", { x: m.x, y: m.y }, () => ({ x: rt.hero.x, y: rt.hero.y }));
    const { key, lines } = linesFor(m.def.id, { chapter: story.chapter, day: story.day, phase: story.phase });
    if (m.talkKey !== key) {
        m.talkKey = key;
        m.next = 0;
    }
    if (!lines.length) return;
    story.speak(m.def.name, lines[m.next % lines.length]!);
    m.next += 1;
};

/** What A does: someone in front of the hero, the kettle, or a pile of rubble. */
export const interact = (rt: Runtime) => {
    const { story, hero, map } = rt;
    for (const reach of REACH) {
        const point = hero.ahead(reach);
        const who = personAt(rt, point.x, point.y);
        if (who) return void speakTo(rt, who);
        const tx = Math.floor(point.x / TILE_SIZE);
        const ty = Math.floor(point.y / TILE_SIZE);
        if (queryCell(map, tx, ty)?.object === "kettle") return void story.kettle();
        if (pileAt(rt, tx, ty)) {
            if (story.phase !== "clearing" && story.phase !== "parts") return void story.rubble();
            if (clear(rt, tx, ty)) story.rubble();
            return;
        }
    }
};

/**
 * Nour goes to her mother by herself, up beside her, and takes the newspaper. If something in the way holds her up for too long, she is
 * put beside her.
 */
export const walkToMother = (rt: Runtime, dt: number) => {
    const mother = rt.mobs.find((m) => m.def.id === "mother")!;
    const stand = { x: mother.x + TILE_SIZE, y: mother.y };
    rt.toMother += dt;
    if (rt.toMother > 4) {
        rt.hero = createMover({ x: stand.x, y: stand.y, facing: "left", assist: 3 });
        return;
    }
    const { hero } = rt;
    const toward = stepToward(hero, stand, 1, hero.facing);
    if (!toward.arrived) {
        hero.step(dt, toward.facing, (box) => heroOpen(rt, box));
        return;
    }
    // Beside her, on her right: turn to face her and take it.
    hero.step(dt, "left", (box) => heroOpen(rt, box));
    interact(rt);
};
