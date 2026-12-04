import { MAP_AREAS, MAP_ROUTES, routeOpen, routePath, type NodeId, type Travel, type Unlock } from "../places/index.ts";

type Point = readonly [number, number];

const centre = (id: Travel): Point => {
    const a = MAP_AREAS.find((area) => area.id === id);
    return a ? [a.x + a.width / 2, a.y + a.height / 2] : [0, 0];
};

export interface Leg {
    readonly route: (typeof MAP_ROUTES)[number];
    /** The head goes through the route from its end to its start. */
    readonly back: boolean;
}

/** The routes the head takes from one place to the next, in order: the fewest open ones, found breadth first. Empty when none joins them. */
export function headRoute(from: Travel, to: Travel, unlocked: readonly Unlock[]): Leg[] {
    const open = MAP_ROUTES.filter((r) => routeOpen(r, unlocked));
    const came = new Map<NodeId, Leg | undefined>([[from, undefined]]);
    for (let queue: NodeId[] = [from]; queue.length;) {
        const here = queue.shift() as NodeId;
        for (const route of open) {
            const next = route.from === here ? route.to : route.to === here ? route.from : undefined;
            if (next === undefined || came.has(next)) continue;
            came.set(next, { route, back: route.to === here });
            queue.push(next);
        }
    }
    const legs: Leg[] = [];
    if (!came.has(to)) return legs;
    for (let at: NodeId = to; at !== from;) {
        const step = came.get(at);
        if (!step) break;
        legs.unshift(step);
        at = step.back ? step.route.to : step.route.from;
    }
    return legs;
}

/** The middle of a place, in tiles. */
export const centreOf = centre;

/**
 * The way the head goes from one place to another on the map, in tiles: out of the first place to its gate, along the open routes and in
 * to the middle of the second. When no open route joins them, a straight line.
 */
export function headPath(from: Travel, to: Travel, unlocked: readonly Unlock[]): Point[] {
    const legs = headRoute(from, to, unlocked);
    if (legs.length === 0) return [centre(from), centre(to)];
    return [centre(from), ...legs.flatMap(({ route, back }) => (back ? [...routePath(route)].reverse() : routePath(route))), centre(to)];
}

/** A line of points with each one replaced by the mean of the `half` points either side of it, so its corners round off; the ends stay put. */
export function averaged(points: readonly Point[], half: number): Point[] {
    return points.map((_, i) => {
        const reach = Math.min(half, i, points.length - 1 - i);
        let x = 0;
        let y = 0;
        for (let k = i - reach; k <= i + reach; k += 1) {
            x += points[k][0];
            y += points[k][1];
        }
        return [x / (reach * 2 + 1), y / (reach * 2 + 1)] as const;
    });
}

/** The point on a line nearest to another point, as its index. */
export function nearest(points: readonly Point[], to: Point): number {
    let best = 0;
    let bestD = Infinity;
    for (const [i, p] of points.entries()) {
        const d = (p[0] - to[0]) ** 2 + (p[1] - to[1]) ** 2;
        if (d < bestD) {
            bestD = d;
            best = i;
        }
    }
    return best;
}

/** A path measured along its length, to find the point a given distance from its start. */
export function along(path: readonly Point[]): { readonly length: number; at(distance: number): Point } {
    const sums = [0];
    for (let i = 1; i < path.length; i += 1) sums.push(sums[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    const length = sums[sums.length - 1];
    return {
        length,
        at(distance) {
            const d = Math.max(0, Math.min(length, distance));
            let lo = 0;
            let hi = sums.length - 1;
            while (hi - lo > 1) {
                const mid = (lo + hi) >> 1;
                if (sums[mid] <= d) lo = mid;
                else hi = mid;
            }
            const span = sums[hi] - sums[lo] || 1;
            const t = (d - sums[lo]) / span;
            return [path[lo][0] + (path[hi][0] - path[lo][0]) * t, path[lo][1] + (path[hi][1] - path[lo][1]) * t];
        }
    };
}
