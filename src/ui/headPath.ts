import { MAP_AREAS, MAP_ROUTES, routeOpen, routePath, type NodeId, type Travel, type Unlock } from "../places/index.ts";

type Point = readonly [number, number];

const centre = (id: Travel): Point => {
    const a = MAP_AREAS.find((area) => area.id === id);
    return a ? [a.x + a.width / 2, a.y + a.height / 2] : [0, 0];
};

/**
 * The way the head goes from one place to another on the map: out of the first place to its gate, along the open routes (the same
 * wandering line the pen draws), and in to the middle of the second. When no open route joins them, a straight line. Tile points, in order.
 */
export function headPath(from: Travel, to: Travel, unlocked: readonly Unlock[]): Point[] {
    const open = MAP_ROUTES.filter((r) => routeOpen(r, unlocked));
    // The fewest routes from one node to the other, found breadth first.
    const came = new Map<NodeId, { route: (typeof open)[number]; back: boolean } | undefined>([[from, undefined]]);
    for (let queue: NodeId[] = [from]; queue.length;) {
        const here = queue.shift() as NodeId;
        for (const route of open) {
            const next = route.from === here ? route.to : route.to === here ? route.from : undefined;
            if (next === undefined || came.has(next)) continue;
            came.set(next, { route, back: route.to === here });
            queue.push(next);
        }
    }
    if (!came.has(to)) return [centre(from), centre(to)];
    const legs: Point[][] = [];
    for (let at: NodeId = to; at !== from;) {
        const step = came.get(at);
        if (!step) break;
        const line = routePath(step.route);
        // `back` means the head went through this route from its end to its start.
        legs.unshift(step.back ? [...line].reverse() : line);
        at = step.back ? step.route.to : step.route.from;
    }
    return [centre(from), ...legs.flat(), centre(to)];
}

/** A path with its wiggles averaged out: each point becomes the mean of its neighbours `radius` points either side, and the ends stay put. */
export function smoothed(path: readonly Point[], radius: number): Point[] {
    // Many evenly spaced points first (a tenth of a tile apart), so the average does not depend on how the path was drawn.
    const dense: Point[] = [path[0]];
    for (let i = 1; i < path.length; i += 1) {
        const [x0, y0] = path[i - 1];
        const [x1, y1] = path[i];
        const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 10));
        for (let k = 1; k <= steps; k += 1) dense.push([x0 + ((x1 - x0) * k) / steps, y0 + ((y1 - y0) * k) / steps]);
    }
    const span = Math.round(radius * 10);
    return dense.map((_, i) => {
        const reach = Math.min(span, i, dense.length - 1 - i);
        let x = 0;
        let y = 0;
        for (let k = i - reach; k <= i + reach; k += 1) {
            x += dense[k][0];
            y += dense[k][1];
        }
        return [x / (reach * 2 + 1), y / (reach * 2 + 1)] as const;
    });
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
