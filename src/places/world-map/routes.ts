/**
 * The paths of the big map, as a graph: places and waypoints joined by routes. Nothing is locked on its own; a place is open when a chain
 * of open routes leads to it from where Nour starts (the house and the camp). A route opens when its `unlock` key has been earned. The
 * keys are working names: which milestone earns which is the story owner's call (`docs/world/places/world-map.md`).
 */
export type Unlock = "start" | "school" | "market" | "water" | "orchard";

export type NodeId = "house" | "camp" | "school" | "market" | "orchard" | "shore" | "crossroads" | "well" | "bridge";

export interface MapNode {
    readonly id: NodeId;
    /** A place has an area on the sheet; a waypoint is only a point on the way. */
    readonly kind: "place" | "waypoint";
    /** Where its routes meet it, in tiles of the big sheet. */
    readonly x: number;
    readonly y: number;
}

/** What shuts a locked route, drawn on it as a marker and a few things on the ground. */
export type Block = "rubble" | "zone" | "bridge" | "tide";

export interface MapRoute {
    readonly id: string;
    readonly from: NodeId;
    readonly to: NodeId;
    /** A wide track or a footpath; the shore path runs along the water. */
    readonly kind: "track" | "footpath" | "shoreline";
    /** Tile points from `from` to `to`, joined by straight lines. */
    readonly points: readonly (readonly [number, number])[];
    readonly unlock: Unlock;
    /** Where the way is shut while it is locked. */
    readonly blocked: { readonly by: Block; readonly at: readonly [number, number] };
}

export const MAP_NODES: readonly MapNode[] = [
    { id: "house", kind: "place", x: 26, y: 24 },
    { id: "camp", kind: "place", x: 42, y: 24 },
    { id: "school", kind: "place", x: 12, y: 10 },
    { id: "market", kind: "place", x: 40, y: 11 },
    { id: "orchard", kind: "place", x: 28, y: 38 },
    { id: "shore", kind: "place", x: 68, y: 24 },
    { id: "crossroads", kind: "waypoint", x: 32, y: 24 },
    { id: "well", kind: "waypoint", x: 26, y: 14 },
    { id: "bridge", kind: "waypoint", x: 31, y: 34 }
];

type P = readonly [number, number];
const route = (
    id: string,
    from: NodeId,
    to: NodeId,
    kind: MapRoute["kind"],
    unlock: Unlock,
    by: Block,
    at: P,
    ...points: P[]
): MapRoute => ({ id, from, to, kind, points, unlock, blocked: { by, at } });

// The house is far from the camp: the way between them is long and winds through what is left of the street.
export const MAP_ROUTES: readonly MapRoute[] = [
    // The two ways that are safe on the first morning: from the house to the crossroads, and on to the camp.
    route("house-crossroads", "house", "crossroads", "track", "start", "rubble", [26, 27], [22, 24], [26, 27], [29, 25], [32, 24]),
    route("crossroads-camp", "crossroads", "camp", "track", "start", "rubble", [36, 22], [32, 24], [36, 22], [39, 25], [42, 24]),
    // North, past the old house, to the school.
    route("house-school", "house", "school", "footpath", "school", "zone", [11, 14], [12, 16], [11, 14], [12, 12], [12, 10]),
    // The well, between the school and the market, and the ways to it.
    route("school-well", "school", "well", "footpath", "school", "rubble", [19, 12], [12, 10], [18, 12], [22, 13], [26, 14]),
    route("crossroads-well", "crossroads", "well", "footpath", "market", "zone", [30, 19], [32, 24], [30, 19], [26, 14]),
    route("well-market", "well", "market", "track", "market", "rubble", [32, 13], [26, 14], [32, 13], [40, 11]),
    // East, to the sea.
    route("camp-shore", "camp", "shore", "footpath", "water", "zone", [65, 24], [62, 24], [65, 24], [68, 24]),
    route("market-shore", "market", "shore", "footpath", "market", "tide", [64, 10], [52, 6], [58, 7], [64, 10], [68, 24]),
    // South, over the stream, to the orchard.
    route("crossroads-orchard", "crossroads", "orchard", "footpath", "orchard", "bridge", [31, 34], [32, 24], [32, 30], [31, 34], [28, 38]),
    route("shore-orchard", "shore", "orchard", "shoreline", "orchard", "tide", [68, 33], [68, 24], [68, 40], [50, 44], [30, 42])
];

/** The places Nour starts from: the house, where she lives, and the camp, where she is. */
export const ROOTS: readonly NodeId[] = ["house", "camp"];

/** The tiles a route passes through, one by one along its straight lines. */
export function walk(points: MapRoute["points"]): [number, number][] {
    const out: [number, number][] = [];
    for (let i = 1; i < points.length; i += 1) {
        const [x0, y0] = points[i - 1];
        const [x1, y1] = points[i];
        const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
        for (let k = 0; k <= steps; k += 1) out.push([Math.round(x0 + ((x1 - x0) * k) / steps), Math.round(y0 + ((y1 - y0) * k) / steps)]);
    }
    return out;
}

/** The way as people walk it: the straight lines, wandered about by a tile or so, and exact at both ends. The ground and the pen share it. */
export function routePath(route: MapRoute): [number, number][] {
    const tiles = walk(route.points);
    const seed = [...route.id].reduce((n, c) => n + c.charCodeAt(0), 0);
    return tiles.map(([x, y], i) => {
        const ease = Math.min(i, tiles.length - 1 - i, 4) / 4;
        return [x + Math.round(1.3 * ease * Math.sin(i * 0.43 + seed)), y + Math.round(1.3 * ease * Math.cos(i * 0.37 + seed * 2))];
    });
}

export const routeOpen = (route: MapRoute, unlocked: readonly Unlock[]): boolean => unlocked.includes(route.unlock);

/** Every node a chain of open routes leads to from the roots. */
export function reachable(unlocked: readonly Unlock[]): ReadonlySet<NodeId> {
    const seen = new Set<NodeId>(ROOTS);
    const open = MAP_ROUTES.filter((r) => routeOpen(r, unlocked));
    for (let grew = true; grew;) {
        grew = false;
        for (const r of open) {
            if (seen.has(r.from) !== seen.has(r.to)) {
                seen.add(r.from);
                seen.add(r.to);
                grew = true;
            }
        }
    }
    return seen;
}
