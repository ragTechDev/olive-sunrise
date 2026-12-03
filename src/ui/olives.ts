import { random } from "./sketch.ts";

/**
 * Olive sprigs for the corners of a paper box, as plain data: a twig, pairs of leaves along it and a few olives hanging on short stems.
 * Pure and seeded like `sketch.ts`, so the same box always grows the same sprigs and tests can check them.
 */

export interface Point {
    readonly x: number;
    readonly y: number;
}

export interface Leaf {
    readonly x: number;
    readonly y: number;
    /** Degrees, 0 pointing right. */
    readonly angle: number;
    readonly length: number;
    readonly width: number;
    /** Every other leaf is a lighter green, so the sprig is not one flat shape. */
    readonly light: boolean;
}

export interface Olive {
    readonly x: number;
    readonly y: number;
    readonly rx: number;
    readonly ry: number;
    readonly angle: number;
}

export interface Sprig {
    readonly twig: string;
    /** Short lines from the twig to each olive. */
    readonly stems: readonly string[];
    readonly leaves: readonly Leaf[];
    readonly olives: readonly Olive[];
}

const fmt = (n: number) => String(Math.round(n * 10) / 10);

/** The outline of a leaf drawn pointing right from the origin: a pointed oval. */
export function leafPath(length: number, width: number): string {
    return `M0 0 Q${fmt(length * 0.5)} ${fmt(-width)} ${fmt(length)} 0 Q${fmt(length * 0.5)} ${fmt(width)} 0 0Z`;
}

export interface SprigOptions {
    /** The most olives it may carry. */
    readonly olives?: number;
    /** Leaf pairs are this many zoomed pixels apart: smaller is lusher. */
    readonly spacing?: number;
}

/**
 * A sprig along the line from `from` to `to`. `inward` is a unit vector pointing into the box: the olives hang that way, so they sit on
 * the paper, while the leaves reach both in and out over the edge. `scale` is the page zoom, so everything grows with the picture.
 */
export function sprig(from: Point, to: Point, inward: Point, scale: number, seed: number, options: SprigOptions = {}): Sprig {
    const { olives: maxOlives = 3, spacing = 4.2 } = options;
    const rand = random(seed);
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    const dx = (to.x - from.x) / length;
    const dy = (to.y - from.y) / length;
    const heading = (Math.atan2(dy, dx) * 180) / Math.PI;
    const bow = (rand() - 0.5) * scale * 1.6;
    const control = { x: (from.x + to.x) / 2 - dy * bow, y: (from.y + to.y) / 2 + dx * bow };
    const twig = `M${fmt(from.x)} ${fmt(from.y)} Q${fmt(control.x)} ${fmt(control.y)} ${fmt(to.x)} ${fmt(to.y)}`;
    const onTwig = (t: number): Point => {
        const u = 1 - t;
        return { x: u * u * from.x + 2 * u * t * control.x + t * t * to.x, y: u * u * from.y + 2 * u * t * control.y + t * t * to.y };
    };
    const side = inward.x * -dy + inward.y * dx > 0 ? 1 : -1;
    const pairs = Math.max(2, Math.floor(length / (scale * spacing)));
    const leaves: Leaf[] = [];
    const olives: Olive[] = [];
    const stems: string[] = [];
    for (let i = 0; i < pairs; i += 1) {
        const t = (i + 0.5) / pairs;
        const base = onTwig(t);
        const size = scale * (3.6 + rand() * 1.6) * (1 - t * 0.25);
        for (const s of [1, -1]) {
            // Leaves on the paper side are short and lie flat, so they stay clear of the words; outside they are full size.
            const inside = s === side;
            const spread = inside ? 22 + rand() * 12 : 42 + rand() * 16;
            const len = inside ? size * 0.55 : size;
            leaves.push({
                x: base.x,
                y: base.y,
                angle: heading + s * spread,
                length: len,
                width: len * 0.3,
                light: (i + (s > 0 ? 1 : 0)) % 2 === 0
            });
        }
        if (i % 2 === 1 && olives.length < maxOlives) {
            const hang = scale * (0.9 + rand() * 0.4);
            const tip = { x: base.x + inward.x * hang, y: base.y + inward.y * hang };
            stems.push(`M${fmt(base.x)} ${fmt(base.y)} L${fmt(tip.x)} ${fmt(tip.y)}`);
            const angle = (Math.atan2(inward.y, inward.x) * 180) / Math.PI + 90 + (rand() - 0.5) * 24;
            olives.push({ x: tip.x + inward.x * scale * 1.2, y: tip.y + inward.y * scale * 1.2, rx: scale * 1.0, ry: scale * 1.5, angle });
        }
    }
    // A leaf at the tip finishes the twig.
    leaves.push({ x: to.x, y: to.y, angle: heading + side * 8, length: scale * 4.2, width: scale * 1.2, light: false });
    return { twig, stems, leaves, olives };
}

/**
 * The sprigs for a box: along the top-left of the top edge, the bottom-right of the bottom edge and, if it is tall enough, down the
 * top-right.
 */
export function boxSprigs(width: number, height: number, scale: number, seed: number): Sprig[] {
    const inset = scale * 2;
    const run = (side: number) => Math.min(side * 0.36, scale * 26);
    const out = [
        sprig({ x: inset, y: 0 }, { x: inset + run(width), y: 0 }, { x: 0, y: 1 }, scale, seed),
        sprig({ x: width - inset, y: height }, { x: width - inset - run(width), y: height }, { x: 0, y: -1 }, scale, seed + 1)
    ];
    if (height >= scale * 16)
        out.push(sprig({ x: width, y: inset }, { x: width, y: inset + run(height) * 0.8 }, { x: -1, y: 0 }, scale, seed + 2));
    return out;
}

/**
 * Sprigs gathered the way a branch is laid on a page: thick in one corner and a thin wisp in the opposite one, with the other two bare.
 * Which corner is thick comes from the seed. The thick corner has a long sprig along each of its two edges, with a short one fanned in
 * between, all lush and with several olives, each a different length; the thin one has a short sprig and one olive.
 */
export function cornerSprigs(width: number, height: number, scale: number, seed: number): Sprig[] {
    const rand = random(seed * 7 + 3);
    const heavy = Math.floor(rand() * 4);
    const light = 3 - heavy;
    const inset = scale * 1.5;
    const corner = (index: number) => ({ cx: index % 2, cy: Math.floor(index / 2) });
    const out: Sprig[] = [];
    const along = (index: number, horizontal: boolean, reach: number, id: number, options: SprigOptions) => {
        const { cx, cy } = corner(index);
        const sx = cx ? -1 : 1;
        const sy = cy ? -1 : 1;
        const x = cx ? width : 0;
        const y = cy ? height : 0;
        out.push(
            horizontal
                ? sprig({ x: x + sx * inset, y }, { x: x + sx * (inset + reach), y }, { x: 0, y: sy }, scale, seed + id, options)
                : sprig({ x, y: y + sy * inset }, { x, y: y + sy * (inset + reach) }, { x: sx, y: 0 }, scale, seed + id, options)
        );
    };
    const tall = height >= scale * 16;
    const run = Math.min(width * 0.3, scale * (24 + rand() * 6));
    const rise = Math.min(height * 0.4, scale * (11 + rand() * 4));
    along(heavy, true, run, 1, { olives: 4, spacing: 3.3 });
    if (tall) along(heavy, false, rise, 2, { olives: 3, spacing: 3.4 });
    along(heavy, true, run * (0.35 + rand() * 0.15), 3, { olives: 2, spacing: 3.2 });
    // The wisp: short, sparse and a little different each time.
    along(light, rand() > 0.5 || !tall, Math.min(width * 0.1, scale * (8 + rand() * 3)), 4, { olives: 1, spacing: 5 });
    return out;
}
