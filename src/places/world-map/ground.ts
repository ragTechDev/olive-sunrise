import { defineMap, townTileset, type PlacedBuilding, type PlacedObject } from "@ragtechdev/pixel-sprites";
import { at, put } from "../helpers.ts";
import { BRIDGE, POOL, streamReach, streamY } from "./coast.ts";
import { MAP_NODES, MAP_ROUTES, routeOpen, routePath, walk, type MapRoute, type Unlock } from "./routes.ts";

/** The sheet in tiles, and the places on it. Kept here (not in `map.ts`) so the ground can be laid out from them without a cycle. */
export const WORLD = { width: 84, height: 48 } as const;

interface Rect {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
}
/**
 * Where the places stand, in tiles of the sheet. The house is in the far west and the camp by the sea: a long way, on purpose, so the
 * landmarks feel far from each other and the way between them is a walk.
 */
export const AREA_RECTS = {
    house: { x: 2, y: 16, width: 24, height: 16 },
    camp: { x: 42, y: 16, width: 20, height: 16 },
    school: { x: 2, y: 0, width: 20, height: 10 },
    market: { x: 30, y: 0, width: 22, height: 11 },
    orchard: { x: 0, y: 36, width: 30, height: 12 },
    shore: { x: 62, y: 0, width: 8, height: 48 }
} as const satisfies Record<string, Rect>;

const inside = (r: Rect, x: number, y: number, pad = 0) =>
    x >= r.x - pad && x < r.x + r.width + pad && y >= r.y - pad && y < r.y + r.height + pad;

/** The same scatter every time: a small seeded random. */
function seeded(seed: number) {
    let a = seed;
    return () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** Where the sea begins on each row of blocks: a coast with headlands and a cove, never a straight line. The sea is the ground itself. */
export const coastBlock = (by: number) =>
    37 + Math.round(1.3 * Math.sin(by * 0.55) + 0.9 * Math.sin(by * 1.3 + 2) + (by > 9 && by < 14 ? 1 : 0));

/** The piers: the row of blocks, and from and to in blocks past the coast. The sheet leaves them out of the water laid over the sea. */
export const PIERS: readonly (readonly [number, number, number])[] = [
    [12, -1, 5],
    [20, -1, 3]
];

/**
 * The ground, one character per 2x2-tile block. Structured where people made it (a schoolyard of cracked paving, the market's bricks, the
 * orchard's rows) and organic everywhere else: patches eaten away at their edges, scattered rubble, a stream that wanders, and a coast
 * with a beach and a pier. Routes are laid over it, wandering: a beaten path where a route is open, and a broken one, path and rubble by
 * turns, where it is still locked, so the way is there and not yet safe.
 */
export function groundRows(unlocked: readonly Unlock[]): string[] {
    const bw = WORLD.width / 2;
    const bh = WORLD.height / 2;
    const grid = Array.from({ length: bh }, () => Array<string>(bw).fill("N"));
    const set = (bx: number, by: number, c: string, over = false) => {
        if (bx < 0 || by < 0 || bx >= bw || by >= bh) return;
        if ((grid[by][bx] === "w" || grid[by][bx] === "p") && !over && c !== "p") return;
        if (grid[by][bx] === "w" && !over) return;
        grid[by][bx] = c;
    };
    const rand = seeded(11);
    // A patch of ground with its edge eaten away: the outer ring is half gone, the next mostly there, and the corners are round.
    const patch = (bx0: number, by0: number, bx1: number, by1: number, c: string | ((bx: number, by: number) => string)) => {
        for (let by = by0; by <= by1; by += 1) {
            for (let bx = bx0; bx <= bx1; bx += 1) {
                const d = Math.min(bx - bx0, bx1 - bx, by - by0, by1 - by);
                const corner = Math.min(bx - bx0, bx1 - bx) === 0 && Math.min(by - by0, by1 - by) === 0;
                const r = rand();
                if (corner || (d === 0 && r < 0.45) || (d === 1 && r < 0.12)) continue;
                set(bx, by, typeof c === "string" ? c : c(bx, by));
            }
        }
    };
    // Scattered rubble and ruin on the open ground.
    for (let by = 0; by < bh; by += 1) {
        for (let bx = 0; bx < bw; bx += 1) {
            const r = rand();
            if (r < 0.03) grid[by][bx] = "Q";
            else if (r < 0.04) grid[by][bx] = "O";
        }
    }
    // The beach: bare sand from a little before the coast out to the sheet's edge. The sheet lays the sea over it along a smooth curve
    // (`coast.ts`), so only the sand west of that curve and the piers show.
    for (let by = 0; by < bh; by += 1) {
        const coast = coastBlock(by);
        for (let bx = coast - 3; bx < bw; bx += 1) if (bx >= coast - 1 || rand() < 0.7) grid[by][bx] = "p";
    }
    // Piers into the sea: a long one, and a broken one beside it.
    for (const [by, from, to] of PIERS)
        for (let bx = coastBlock(by) + from; bx < Math.min(bw, coastBlock(by) + to); bx += 1) grid[by][bx] = "K";
    // The school's yard: cracked paving inside its fence.
    patch(3, 1, 10, 3, "L");
    // The market: brick paving, a cracked road along its south side.
    patch(16, 1, 24, 4, "K");
    patch(15, 5, 25, 5, "M");
    // The orchard: untilled rows with lanes between them.
    patch(1, 19, 13, 23, (_bx, by) => (by === 21 ? "p" : "u"));
    // The routes, as they are walked.
    for (const route of MAP_ROUTES) {
        const open = routeOpen(route, unlocked);
        const wide = route.kind === "track";
        const seen = new Set<string>();
        // The blocks the way crosses, joined edge to edge: a step from one block to another on the diagonal gets the block between, so the
        // path is one unbroken strip.
        const blocks: [number, number][] = [];
        for (const [x, y] of routePath(route)) {
            const bx = Math.floor(x / 2);
            const by = Math.floor(y / 2);
            const last = blocks[blocks.length - 1];
            if (last && last[0] === bx && last[1] === by) continue;
            if (last && last[0] !== bx && last[1] !== by) blocks.push([bx, last[1]]);
            blocks.push([bx, by]);
        }
        for (const [bx, by] of blocks) {
            const key = `${bx},${by}`;
            if (seen.has(key)) continue;
            seen.add(key);
            if (open) {
                set(bx, by, "p");
                if (wide) set(bx, by + 1, "p");
            } else {
                // The way is there, whole, and shut by rubble only where its marker stands.
                const [ox, oy] = route.blocked.at;
                set(bx, by, Math.hypot(bx * 2 + 1 - ox, by * 2 + 1 - oy) < 2.5 ? "Q" : "p");
            }
        }
    }
    // The bridge over the stream, where the way to the orchard crosses it.
    if (unlocked.includes("orchard")) {
        for (const bx of BRIDGE) {
            const cy = streamY(bx * 16 + 8);
            for (let by = Math.floor((cy - 14) / 16); by <= Math.floor((cy + 14) / 16); by += 1) set(bx, by, "K");
        }
    }
    return grid.map((row) => row.join(""));
}

/** What each way's block looks like on the ground while it is shut. */
function blocker(route: MapRoute): PlacedObject[] {
    const [x, y] = route.blocked.at;
    switch (route.blocked.by) {
        case "rubble":
            return [...at("rock_heap", [x, y]), ...at("rock_pile", [x + 1, y + 1]), ...at("rock", [x - 1, y + 1])];
        case "zone":
            return [...at("stick", [x - 1, y], [x, y - 1], [x + 1, y]), ...at("jerrycan", [x, y + 1])];
        case "bridge":
            return [
                ...at("stick", [x - 1, y - 1], [x + 1, y + 2]),
                ...at("rock", [x - 1, y + 2], [x + 1, y - 1]),
                ...at("crate", [x + 1, y])
            ];
        case "tide":
            return [...at("rock", [x, y], [x + 1, y + 1], [x - 1, y + 1]), ...at("sack", [x, y + 1])];
    }
}

/** A lantern at the middle of each open route, lit: the committee's mark that the way is safe. */
function marker(route: MapRoute): PlacedObject[] {
    const pts = walk(route.points);
    const [x, y] = pts[Math.floor(pts.length / 2)];
    return put("lantern", { fire: "dim" }, [x, y - 1]);
}

const row = (id: PlacedObject["id"], x0: number, y: number, count: number, step: number): PlacedObject[] =>
    Array.from({ length: count }, (_, i) => ({ id, x: x0 + i * step, y }));

/** Things that stand where they stand whatever is open: each place's own furniture, round its own ground. */
function places(): { objects: PlacedObject[]; buildings: PlacedBuilding[] } {
    const sandX = (by: number) => coastBlock(by) * 2 - 3;
    const objects: PlacedObject[] = [
        // The school: a fence round the yard, desks in the open, a board, a tree for shade.
        ...row("fence", 3, 9, 8, 1),
        ...at("chalkboard", [8, 5]),
        ...at("desk", [5, 7], [7, 7], [9, 7], [11, 7]),
        ...at("chair", [5, 8], [7, 8], [9, 8], [11, 8]),
        ...at("book", [6, 7]),
        ...put("shrub", { species: "oleander" }, [15, 8], [20, 9]),
        ...at("shade_tree", [17, 7]),
        ...at("rock_pile", [14, 3], [19, 5]),
        ...at("box", [16, 2]),
        // The market: stalls in two rows, with what is left to sell, and a palm at each end.
        ...row("market_table", 32, 4, 5, 4),
        ...row("market_table", 34, 8, 4, 4),
        ...at("crate", [33, 2], [38, 2], [45, 2], [51, 6]),
        ...at("sack", [35, 2], [41, 2], [48, 9], [32, 9]),
        ...at("brick_stack", [49, 3], [31, 6]),
        ...at("jar", [33, 3], [37, 3], [41, 3], [45, 3]),
        ...at("bread", [35, 7], [39, 7]),
        ...at("pail", [43, 9]),
        ...put("palm", { species: "date_palm" }, [30, 1], [43, 1]),
        ...put("lantern", { fire: "dim" }, [36, 6], [44, 6]),
        // The orchard: burnt olives standing in their rows, a trough and a barrel at the gate.
        ...row("olive_stump", 3, 38, 7, 3),
        ...row("olive_stump", 4, 41, 6, 3),
        ...row("olive_stump", 3, 44, 7, 3),
        ...row("olive_stump", 4, 47, 6, 3),
        ...at("water_trough", [26, 40]),
        ...at("rain_barrel", [28, 41]),
        ...at("stick", [2, 40], [14, 43], [9, 46]),
        ...at("rock", [11, 38], [19, 45]),
        // The well: a trough with pails and a barrel by it.
        ...at("water_trough", [26, 15]),
        ...at("pail", [25, 15], [24, 13]),
        ...at("rain_barrel", [26, 12]),
        // The crossroads: a lantern and a sack, where the ways meet.
        ...put("lantern", { fire: "dim" }, [31, 23]),
        ...at("sack", [33, 23]),
        // Ruins on the long way between the house and the camp: what a street was.
        ...at("crate", [28, 28], [37, 27], [35, 20]),
        ...at("rock_pile", [27, 22], [39, 28], [30, 29]),
        // The shore: what came up on the sand, the still for the water, and the fishers' things by the pier.
        ...at("solar_still", [66, 28]),
        ...at("jerrycan", [67, 27], [67, 30]),
        ...at("pail", [66, 30]),
        ...at("sack", [67, 22]),
        ...at("washing_tub", [66, 20]),
        ...at("crate", [sandX(6), 12], [sandX(12) + 1, 22]),
        ...put("shrub", { species: "oleander" }, [66, 14], [67, 40]),
        ...put("palm", { species: "date_palm" }, [65, 6], [66, 44]),
        // The pool at the stream's head: a little green round it.
        ...put("shrub", { species: "oleander" }, [Math.round(POOL.x / 8) - 5, Math.round(POOL.y / 8) - 4]),
        ...put("succulent", { species: "spanish_dagger" }, [Math.round(POOL.x / 8) - 3, Math.round(POOL.y / 8) + 2]),
        ...at("rock", [Math.round(POOL.x / 8) - 6, Math.round(POOL.y / 8)], [Math.round(POOL.x / 8) + 1, Math.round(POOL.y / 8) - 4])
    ];
    // Reeds along the stream's banks, alternating sides in clumps, and round the pool; none at the bridge.
    for (let x = POOL.x + 36, n = 0; x < 62 * 8; x += 30 + (n % 3) * 9, n += 1) {
        if (x >= (BRIDGE[0] - 1) * 16 && x < (BRIDGE[1] + 2) * 16) continue;
        const side = n % 2 === 0 ? -1 : 1;
        const tx = Math.round(x / 8);
        const ty = Math.round((streamY(x) + side * (streamReach(x) + 10)) / 8) - (side < 0 ? 1 : 0);
        objects.push(...put("shrub", { species: "reeds" }, [tx, ty]));
    }
    objects.push(
        ...put(
            "shrub",
            { species: "reeds" },
            [Math.round(POOL.x / 8) - 4, Math.round(POOL.y / 8) + 1],
            [Math.round(POOL.x / 8) + 2, Math.round(POOL.y / 8) + 3],
            [Math.round(POOL.x / 8) - 1, Math.round(POOL.y / 8) - 3]
        )
    );
    // Rocks along the waterline, where the sand meets the sea.
    const rand = seeded(5);
    for (let by = 1; by < WORLD.height / 2 - 1; by += 1) if (rand() < 0.5) objects.push(...at("rock", [sandX(by) + 2, by * 2]));
    // Every building here is its own: no two share a width, roof, walls or door, so none looks like a copy of another.
    const buildings: PlacedBuilding[] = [
        { config: { damage: "ruin", width: 8, storeys: 1, roof: "flat", wall: "stone" }, x: 6, y: 0 },
        {
            config: {
                damage: "half",
                width: 5,
                storeys: 1,
                roof: "gable",
                roofMaterial: "ceramic",
                wall: "brick",
                door: "left"
            },
            x: 34,
            y: 28
        },
        {
            config: {
                damage: "dilapidated",
                width: 6,
                storeys: 2,
                roof: "hip",
                roofMaterial: "shingle",
                wall: "clapboard",
                doorStyle: "arched"
            },
            x: 44,
            y: 38
        },
        { config: { damage: "ruin", width: 7, storeys: 1, roof: "saltbox", wall: "timber", wing: "right" }, x: 23, y: 18 },
        { config: { damage: "ruin", width: 5, storeys: 2, roof: "gambrel", wall: "brick" }, x: 53, y: 1 },
        {
            config: { damage: "half", width: 6, storeys: 1, roof: "hipFlat", wall: "stone", door: "right", chimney: "left" },
            x: 36,
            y: 14
        }
    ];
    return { objects, buildings };
}

/** Loose things between the places: rubble, sticks, a shrub or a cactus here and there, never on a way or inside the camp and the house. */
function scatter(): PlacedObject[] {
    const rand = seeded(23);
    const pick = <T>(list: readonly T[]) => list[Math.floor(rand() * list.length)];
    const ways = new Set<string>();
    for (const r of MAP_ROUTES)
        for (const [x, y] of walk(r.points))
            for (let dx = -1; dx <= 1; dx += 1) for (let dy = -1; dy <= 1; dy += 1) ways.add(`${x + dx},${y + dy}`);
    const nodes = MAP_NODES.map((n) => ({ x: n.x - 3, y: n.y - 3, width: 6, height: 6 }));
    const out: PlacedObject[] = [];
    for (let i = 0; i < 700 && out.length < 40; i += 1) {
        const x = 1 + Math.floor(rand() * (WORLD.width - 2));
        const y = 1 + Math.floor(rand() * (WORLD.height - 2));
        if (x >= coastBlock(Math.floor(y / 2)) * 2 - 3) continue;
        if (ways.has(`${x},${y}`) || nodes.some((n) => inside(n, x, y))) continue;
        if (Object.values(AREA_RECTS).some((r) => inside(r, x, y, 1) && r !== AREA_RECTS.shore && r !== AREA_RECTS.orchard)) continue;
        if (x * 8 >= 200 && Math.abs(y * 8 + 4 - streamY(x * 8 + 4)) < streamReach(x * 8 + 4) + 12) continue; // the stream
        const kind = pick(["rock", "rock", "stick", "stick", "rock_pile", "shrub", "cactus", "succulent", "box", "crate"] as const);
        if (kind === "shrub") out.push(...put("shrub", { species: "oleander" }, [x, y]));
        else if (kind === "cactus") out.push(...put("cactus", { species: "prickly_pear" }, [x, y]));
        else if (kind === "succulent") out.push(...put("succulent", { species: "spanish_dagger" }, [x, y]));
        else out.push(...at(kind, [x, y]));
    }
    return out;
}

/** The ground of the whole sheet, with everything on it, for the routes that are open now. */
export function baseMap(unlocked: readonly Unlock[] = ["start"]) {
    const { objects, buildings } = places();
    const open = MAP_ROUTES.filter((r) => routeOpen(r, unlocked));
    const shut = MAP_ROUTES.filter((r) => !routeOpen(r, unlocked));
    const rows = groundRows(unlocked);
    const make = (list: readonly PlacedObject[]) => defineMap(townTileset, rows, list, buildings);
    make([]);
    // In order of importance: what shuts a way or marks it, then each place's furniture, then the scatter. Whatever the map refuses (it
    // will not stand two things on one spot) is left out, so the later and less important things give way.
    const placed: PlacedObject[] = [];
    for (const thing of [...shut.flatMap(blocker), ...open.flatMap(marker), ...objects, ...scatter()]) {
        try {
            make([...placed, thing]);
            placed.push(thing);
        } catch {
            // no room here
        }
    }
    return make(placed);
}

/** The kind of ground each terrain character is, for softening the boundaries between kinds (`softenGround`): scorched earth and its rubble, paths, the paving of the market and the school, and tilled ground. */
const KIND: Readonly<Record<string, number>> = { N: 0, Q: 0, O: 0, p: 1, K: 2, L: 3, M: 4, u: 5 };
/** How high each kind lies: a path is worn down into the earth, paving stands a little proud of it. */
export const GROUND_RANKS: readonly number[] = [1, 0, 2, 2, 2, 1.5];

/** The ground alone, with nothing standing on it, and which kind of ground each pixel of the sheet is (a block is 16 pixels). */
export function groundLook(unlocked: readonly Unlock[]) {
    const rows = groundRows(unlocked);
    return {
        ground: defineMap(townTileset, rows, []),
        kindOf: (x: number, y: number): number => KIND[rows[Math.floor(y / 16)]?.[Math.floor(x / 16)] ?? ""] ?? -1
    };
}
