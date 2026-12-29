import * as textEn from "./text.ts";
import { defineMap, townTileset } from "@ragtechdev/pixel-sprites";
import { AREA_RECTS, WORLD } from "./ground.ts";
import {
    MAP_NODES,
    MAP_ROUTES,
    ROOTS,
    reachable,
    routePath,
    routeOpen,
    type Block,
    type MapNode,
    type MapRoute,
    type NodeId,
    type Unlock
} from "./routes.ts";
import { words } from "../../i18n/index.ts";
import { fill } from "../../story/tokens.ts";

const text = words(textEn);

/**
 * The map Huda gives is the real world, seen from above: the camp and the old house are the very maps the game plays on (`camp()` and
 * `courtyard()`), drawn at 8 pixels a tile (`toMapVariant` with `size: 8`) with all their tiles and things, and laid out on a bigger
 * sheet of scorched earth with the sea down the east side (a coast with a beach and a pier, part of the ground). `WORLD` is that sheet's size in tiles; `baseMap(unlocked)` is its ground and
 * everything on it (it changes as routes open) and `routes.ts` the paths between the places.
 */
export { GROUND_RANKS, PIERS, WORLD, baseMap, coastBlock, groundLook } from "./ground.ts";
export { MAP_NODES, MAP_ROUTES, ROOTS, reachable, routePath, routeOpen };
export type { Block, MapNode, MapRoute, NodeId, Unlock };

/** A place on the big map, in tiles of the big sheet (`WORLD`). It is open when a chain of open routes reaches it (`reachable`). */
export interface MapArea {
    readonly id: "house" | "camp" | "school" | "market" | "orchard" | "shore";
    readonly name: string;
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
}
/** The places the map can take Nour to, for now: where there is a map of the place to play on. */
export type Travel = "house" | "camp";
export const TRAVEL: readonly Travel[] = ["house", "camp"];

type Way = "up" | "down" | "left" | "right";
const centre = (id: Travel) => {
    const a = AREA_RECTS[id];
    return { x: a.x + a.width / 2, y: a.y + a.height / 2 };
};

/**
 * The place the head moves to when an arrow is pressed on the map: the nearest open place that lies that way from `from`, favouring the
 * ones straight ahead, or `from` itself when there is none.
 */
export function nextPlace(from: Travel, way: Way, open: ReadonlySet<string>): Travel {
    const here = centre(from);
    const along = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[way];
    let best: Travel = from;
    let bestScore = Infinity;
    for (const id of TRAVEL) {
        if (id === from || !open.has(id)) continue;
        const c = centre(id);
        const ahead = (c.x - here.x) * along[0] + (c.y - here.y) * along[1];
        const aside = Math.abs((c.x - here.x) * along[1]) + Math.abs((c.y - here.y) * along[0]);
        if (ahead <= 0) continue;
        const score = ahead + aside * 2;
        if (score < bestScore) {
            bestScore = score;
            best = id;
        }
    }
    return best;
}

export const MAP_AREAS: readonly MapArea[] = (Object.keys(AREA_RECTS) as (keyof typeof AREA_RECTS)[]).map((id) => ({
    id,
    // Read when shown, not when this file loads: the language is chosen after the imports run (`words` in `src/i18n`), and the camp's is the
    // name the player chose (`{camp}`).
    get name() {
        return fill(text.AREA_NAMES[id]);
    },
    ...AREA_RECTS[id]
}));

/** All water, the size of the sheet: the sheet lays it in east of its smooth coast (`coast.ts`), so the shore is a curve and not steps. */
export const seaMap = defineMap(
    townTileset,
    Array.from({ length: WORLD.height / 2 }, () => "w".repeat(WORLD.width / 2))
);
export { MAP_TILE, coastX, inStream, isSea, laySea } from "./coast.ts";
