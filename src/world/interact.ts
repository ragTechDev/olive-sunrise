// What A does: speak to someone, speak to the kettle, or clear a pile of rubble; and Nour walking to her mother to take the newspaper.
import { stepToward, createMover } from "@ragtechdev/pixel-engine";
import { queryCell, TILE_SIZE, type PlacedObject } from "@ragtechdev/pixel-sprites";
import { CARDBOARD, DOOR_PILE, houseAt, isHerPile, isHomePile } from "../places/index.ts";
import { linesFor } from "../story/index.ts";
import { flagsOf } from "../story/flags.ts";
import { REACH, blocker, standing, turnedAway } from "./constants.ts";
import { here, heroOpen } from "./rooms.ts";
import { startWork } from "../chapters/ch1/opening/ruin/work.ts";
import type { Runtime } from "./runtime.ts";
import type { Mob } from "./types.ts";

/** The pile of rubble that covers a tile, if there is one. */
const pileAt = (rt: Runtime, tx: number, ty: number): PlacedObject | undefined =>
    rt.map.objects.find((o) => o.id === "rock_pile" && tx >= o.x && tx < o.x + 2 && ty >= o.y && ty < o.y + 2);

/**
 * The person whose tile covers a point, if anyone. Someone sitting or lying is drawn where they rest, not on their tile, so the box round
 * the place they rest on (and the body above it) answers too: she is found from every side.
 */
const personAt = (rt: Runtime, px: number, py: number): Mob | undefined =>
    here(rt).find((m) => {
        if (px >= m.x && px < m.x + TILE_SIZE && py >= m.y + 2 && py < m.y + TILE_SIZE + 2) return true;
        if (standing(m.def.look) || !m.def.rest) return false;
        const seat = blocker(m);
        return px >= seat.x - 2 && px < seat.x + seat.width + 2 && py >= seat.y - 12 && py < seat.y + seat.height + 3;
    });

const speakTo = (rt: Runtime, m: Mob) => {
    const { story, toss, hero } = rt;
    m.talking = true;
    m.facing = turnedAway[hero.facing];
    if (m.def.id === "huda" && story.phase === "errand") return void story.huda();
    // Yousef is handed Huda's kettle: it flies from Nour to him.
    if (m.def.id === "yousef" && story.yousef()) return void toss.start("kettle", { x: hero.x, y: hero.y }, { x: m.x, y: m.y });
    // Sami gives Nour his battery for Mazen once he has told her; Mazen is handed it, and it flies from Nour to him.
    if (m.def.id === "sami" && story.sami()) return;
    if (m.def.id === "mazen" && story.mazen()) return void toss.start("battery", { x: hero.x, y: hero.y }, { x: m.x, y: m.y });
    // Her laptop: Mazen looks it over and says what it needs.
    if (m.def.id === "mazen" && story.mazenLaptop()) return;
    // Sami is the one who knows electronics: the building begins.
    if (m.def.id === "sami" && story.samiLaptop()) return;
    // Her mother holds out the newspaper: it flies from her hands to Nour's.
    if (m.def.id === "mother" && story.takePamphlet())
        return void toss.start("newspaper", { x: m.x, y: m.y }, () => ({ x: rt.hero.x, y: rt.hero.y }));
    // Dalia ladles a bowl at the give-out; her mother takes the bag and the bread she has brought home.
    if (m.def.id === "dalia" && story.aidServe()) return;
    if (m.def.id === "mother" && story.deliver()) return;
    // Her family sees her hands full and her pockets full too: they say where to put it.
    if (story.stashHint(m.def.id)) return;
    // A neighbour she trusts: the first chat of the day earns a little more, and a heart event may be due.
    if (story.meet(m.def.id)) return;
    // The teacher lends a pencil for the copy of the map.
    if (m.def.id === "amal" && story.amal()) return;
    // A neighbour who will swap what she carries for food or coins.
    if (story.trade(m.def.id)) return;
    const { key, lines } = linesFor(m.def.id, {
        chapter: story.chapter,
        phase: story.phase,
        hour: story.clock.hour,
        flags: flagsOf(story),
        hearts: Object.fromEntries(story.relationships.map((r) => [r.id, r.hearts]))
    });
    if (m.talkKey !== key) {
        m.talkKey = key;
        m.next = 0;
    }
    if (!lines.length) return;
    story.speak(m.def.id, lines[m.next % lines.length]!);
    m.next += 1;
};

/** A piece of cardboard lying on a tile Nour is facing, while she is looking for them: its place in `CARDBOARD`, or -1. */
export const cardboardAt = (rt: Runtime, tx: number, ty: number): number =>
    rt.place === "camp" && rt.story.phase === "errand" && rt.story.errand === "gather"
        ? CARDBOARD.findIndex((c, i) => c.x === tx && c.y === ty && !rt.story.cardboardTaken.includes(i))
        : -1;

/** What A does: someone in front of the hero, the kettle, or a pile of rubble. */
export const interact = (rt: Runtime) => {
    const { story, hero, map } = rt;
    for (const reach of REACH) {
        const point = hero.ahead(reach);
        const who = personAt(rt, point.x, point.y);
        if (who) return void speakTo(rt, who);
        const tx = Math.floor(point.x / TILE_SIZE);
        const ty = Math.floor(point.y / TILE_SIZE);
        const board = cardboardAt(rt, tx, ty);
        if (board >= 0) return void story.pickCardboard(board);
        if (queryCell(map, tx, ty)?.object === "kettle") return void story.kettle();
        // The family's mattress: she lies down to sleep (supper first, once it is evening).
        if (rt.place === "tent" && queryCell(map, tx, ty)?.object === "mattress") return void story.layDown();
        // The box in the family tent: put what she holds in it, or take it out.
        if (rt.place === "tent" && queryCell(map, tx, ty)?.object === "box") return void story.useBox();
        // Mazen's solar station: leave the phone to charge, or take it back.
        if (queryCell(map, tx, ty)?.object === "solar_panel_hub") return void story.station();
        // A house on Fig Lane: its door tells her whose it is.
        if (rt.place === "house") {
            const house = houseAt(tx, ty);
            if (house >= 0) return void story.house(house);
        }
        const pile = pileAt(rt, tx, ty);
        if (pile) {
            // Her own: the piles about her door, and the fallen ceiling inside. The one wedged in the doorway waits for the sides.
            const mine = rt.place === "home" ? isHomePile(pile.x, pile.y) : isHerPile(pile.x, pile.y);
            if (rt.place === "house" && mine && pile.x === DOOR_PILE[0] && pile.y === DOOR_PILE[1] && story.wedged()) return;
            // A neighbour's pile can be cleared too: it takes her strength, and the story is not touched (see `practise`).
            if (!(!mine && story.practicable()) && !story.canClear(mine)) return;
            if (story.tired()) return;
            // She works at it: the pile shrinks as she goes, and the story hears of it when it is done.
            return void startWork(rt, pile.x, pile.y, mine);
        }
    }
};

/** Where the thing A would act on is, in pixels: the middle of its top edge (a person's head, a pile's top). */
export interface ActTarget {
    readonly x: number;
    readonly y: number;
}

/** The thing in front of the hero for A to do something with: a person, the kettle, the bed, a box, the station, a door, a pile or a piece of cardboard. */
export const actTarget = (rt: Runtime): ActTarget | undefined => {
    const { map } = rt;
    const tile = (tx: number, ty: number) => ({ x: tx * TILE_SIZE + TILE_SIZE / 2, y: ty * TILE_SIZE });
    for (const reach of REACH) {
        const point = rt.hero.ahead(reach);
        const who = personAt(rt, point.x, point.y);
        if (who) return { x: who.x + TILE_SIZE / 2, y: who.y };
        const tx = Math.floor(point.x / TILE_SIZE);
        const ty = Math.floor(point.y / TILE_SIZE);
        if (cardboardAt(rt, tx, ty) >= 0) return tile(tx, ty);
        const object = queryCell(map, tx, ty)?.object;
        if (object === "kettle" || object === "solar_panel_hub") return tile(tx, ty);
        if (rt.place === "tent" && (object === "mattress" || object === "box")) return tile(tx, ty);
        if (rt.place === "house" && houseAt(tx, ty) >= 0) return tile(tx, ty);
        const pile = pileAt(rt, tx, ty);
        if (pile) return { x: pile.x * TILE_SIZE + TILE_SIZE, y: pile.y * TILE_SIZE };
    }
    return undefined;
};

/** Where she climbs onto her mattress, and the spot on it where she lies (in pixels). */
const BED_FOOT = { x: 112, y: 70 };
const BED_LIE = { x: 112, y: 34 };

/**
 * After her bread at bedtime, Nour goes to her mattress by herself, up to its foot, then climbs on and lies down. If something in the way
 * holds her up for too long, she is put on it.
 */
export const walkToBed = (rt: Runtime, dt: number) => {
    rt.bedTime += dt;
    const { hero } = rt;
    const toward = stepToward(hero, BED_FOOT, 1, hero.facing);
    if (rt.bedTime < 6 && !toward.arrived) {
        hero.step(dt, toward.facing, (box) => heroOpen(rt, box));
        return;
    }
    rt.hero = createMover({ x: BED_LIE.x, y: BED_LIE.y, facing: "up", assist: 3 });
    rt.bedTime = 0;
    rt.story.lieDown();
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
