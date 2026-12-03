/**
 * Hand-drawn shapes for the paper boxes, as SVG path data. Pure and seeded: the same seed and size always draw the same wobble, so a box
 * does not shiver when it is redrawn, and tests can check it.
 */

interface Point {
    readonly x: number;
    readonly y: number;
}

/** A small seeded random number generator (mulberry32): a function that gives numbers from 0 up to, not including, 1. */
export function random(seed: number): () => number {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const fmt = (n: number) => String(Math.round(n * 10) / 10);
const at = (p: Point) => `${fmt(p.x)} ${fmt(p.y)}`;
const mid = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

/** Points along a straight line from `a` to `b`, about `step` apart, each pushed sideways by up to `amp`. */
function along(a: Point, b: Point, step: number, amp: number, rand: () => number, includeEnd: boolean): Point[] {
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    const count = Math.max(2, Math.round(length / step));
    const nx = -(b.y - a.y) / length;
    const ny = (b.x - a.x) / length;
    const out: Point[] = [];
    for (let i = 0; i < (includeEnd ? count + 1 : count); i += 1) {
        const t = i / count;
        const push = (rand() * 2 - 1) * amp;
        out.push({ x: a.x + (b.x - a.x) * t + nx * push, y: a.y + (b.y - a.y) * t + ny * push });
    }
    return out;
}

/** A closed, softly wobbling rectangle: the shape of a sheet of paper cut by hand. */
export function wobblyRect(width: number, height: number, seed: number, amp: number, step: number): string {
    const rand = random(seed);
    const corners: Point[] = [
        { x: 0, y: 0 },
        { x: width, y: 0 },
        { x: width, y: height },
        { x: 0, y: height }
    ];
    const points = corners.flatMap((from, i) => along(from, corners[(i + 1) % 4], step, amp, rand, false));
    const last = points[points.length - 1];
    let d = `M ${at(mid(last, points[0]))}`;
    points.forEach((p, i) => {
        d += ` Q ${at(p)} ${at(mid(p, points[(i + 1) % points.length]))}`;
    });
    return `${d} Z`;
}

/**
 * The four sides drawn as separate pen strokes, each a little crooked, each running a little past its corner, the way a rectangle is
 * drawn by hand. Draw it twice with two seeds for a sketchy double line.
 */
export function sketchSides(width: number, height: number, seed: number, amp: number, step: number, overshoot: number): string {
    const rand = random(seed);
    const jitter = () => (rand() * 2 - 1) * overshoot * 0.5;
    const sides: [Point, Point][] = [
        [
            { x: -overshoot + jitter(), y: jitter() },
            { x: width + overshoot + jitter(), y: jitter() }
        ],
        [
            { x: width + jitter(), y: -overshoot + jitter() },
            { x: width + jitter(), y: height + overshoot + jitter() }
        ],
        [
            { x: width + overshoot + jitter(), y: height + jitter() },
            { x: -overshoot + jitter(), y: height + jitter() }
        ],
        [
            { x: jitter(), y: height + overshoot + jitter() },
            { x: jitter(), y: -overshoot + jitter() }
        ]
    ];
    return sides
        .map(([from, to]) => {
            const points = along(from, to, step, amp, rand, true);
            let d = `M ${at(points[0])}`;
            for (let i = 1; i < points.length - 1; i += 1) d += ` Q ${at(points[i])} ${at(mid(points[i], points[i + 1]))}`;
            return `${d} L ${at(points[points.length - 1])}`;
        })
        .join(" ");
}

/** Creases, as zigzag lines running in from the edges across the sheet, for the folds of crumpled paper. One path each. */
export function creases(width: number, height: number, seed: number, count: number): string[] {
    const rand = random(seed);
    const reach = Math.min(width, height);
    return Array.from({ length: count }, () => {
        const side = Math.floor(rand() * 4);
        const along = rand();
        const start: Point = [
            { x: along * width, y: 0 },
            { x: width, y: along * height },
            { x: along * width, y: height },
            { x: 0, y: along * height }
        ][side];
        // Inward, with a slant.
        let angle = [Math.PI / 2, Math.PI, -Math.PI / 2, 0][side] + (rand() - 0.5) * 1.2;
        let p = start;
        let d = `M ${at(p)}`;
        const segments = 3 + Math.floor(rand() * 3);
        for (let i = 0; i < segments; i += 1) {
            const length = reach * (0.08 + rand() * 0.16);
            angle += (rand() - 0.5) * 1.1;
            p = { x: p.x + Math.cos(angle) * length, y: p.y + Math.sin(angle) * length };
            d += ` L ${at(p)}`;
        }
        return d;
    });
}
