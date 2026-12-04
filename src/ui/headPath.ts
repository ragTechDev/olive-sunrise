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

/** Points along a path a `stride` of tiles apart, the first and last included: where a hopping head lands. */
export function landings(path: readonly Point[], stride: number): Point[] {
    const out: Point[] = [path[0]];
    let carried = 0;
    for (let i = 1; i < path.length; i += 1) {
        carried += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
        if (carried >= stride) {
            out.push(path[i]);
            carried = 0;
        }
    }
    const last = path[path.length - 1];
    if (out[out.length - 1] !== last) out.push(last);
    return out;
}
