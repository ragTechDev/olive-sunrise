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

/**
 * The map Huda gives is the real world, seen from above: the camp and the old house are the very maps the game plays on (`camp()` and
 * `courtyard()`), drawn at 8 pixels a tile (`toMapVariant` with `size: 8`) with all their tiles and things, and laid out on a bigger
 * sheet of scorched earth with the sea down the east side (a coast with a beach and a pier, part of the ground). `WORLD` is that sheet's size in tiles; `baseMap(unlocked)` is its ground and
 * everything on it (it changes as routes open) and `routes.ts` the paths between the places.
 */
export { PIERS, WORLD, baseMap, coastBlock } from "./ground.ts";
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
const NAMES = {
    house: "Your house",
    camp: "The camp",
    school: "The school",
    market: "The market",
    orchard: "The orchard",
    shore: "The shore"
} as const;
export const MAP_AREAS: readonly MapArea[] = (Object.keys(AREA_RECTS) as (keyof typeof AREA_RECTS)[]).map((id) => ({
    id,
    name: NAMES[id],
    ...AREA_RECTS[id]
}));

/** All water, the size of the sheet: the sheet lays it in east of its smooth coast (`coast.ts`), so the shore is a curve and not steps. */
export const seaMap = defineMap(
    townTileset,
    Array.from({ length: WORLD.height / 2 }, () => "w".repeat(WORLD.width / 2))
);
export { MAP_TILE, coastX, isSea, laySea } from "./coast.ts";
