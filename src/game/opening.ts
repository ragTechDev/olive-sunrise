// The opening shot of the day, worked out from the seconds since it began: a slow pan across the whole camp that comes to rest at Nour's
// tent, a zoom in that darkens as it goes, then the tent itself brightening for a quiet moment before anyone speaks. No drawing here:
// `draw.ts` paints what this says.
import { OPENING_PAN, OPENING_ZOOM } from "../story/ch1/day-1/tent.ts";
import type { View } from "./types.ts";

export interface Shot {
    /** Which room is shown: the camp while panning and zooming, then the family tent. */
    readonly place: "camp" | "tent";
    /** The point of the camp at the middle of the picture, in pixels. */
    readonly x: number;
    readonly y: number;
    /** How much the picture is magnified, round the middle. 1 is the usual size. */
    readonly zoom: number;
    /** 0 is clear and 1 is the warm dark of a fade. */
    readonly dark: number;
}

const smooth = (u: number) => u * u * (3 - 2 * u);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const clamp01 = (u: number) => Math.max(0, Math.min(1, u));

/** Seconds the picture takes to come up out of the dark at the very start, and the tent to come up after the zoom. */
const FADE_IN = 1.2;
const TENT_FADE = 0.8;
/** How much closer the zoom goes in on the tent than the pan was. */
const ZOOM_IN = 2.4;

/** Keeps a view of `span` pixels inside a map of `size` pixels, by its middle; a map smaller than the view is centred. */
const keep = (centre: number, size: number, span: number) =>
    size <= span ? size / 2 : Math.min(Math.max(centre, span / 2), size - span / 2);

type Point = { x: number; y: number };

/**
 * How much the pan magnifies the camp: a whole number, so every pixel stays the same size and the picture does not shimmer. It is 1
 * unless the window is so big that the whole camp would fit in view with nothing to pan over, when the view holds about two thirds of it.
 */
export const panZoom = (camp: View, view: View): number =>
    Math.max(1, Math.ceil(Math.max(view.width / (camp.width * 0.65), view.height / (camp.height * 0.65))));

/**
 * The route the middle of the picture takes: along the top of the camp from the far side from the tent, down the other edge, back along
 * the bottom, and then up to the tent, so every part of the camp goes by. Each point keeps the view inside the camp.
 */
export function panRoute(camp: View, focus: Point, view: View): Point[] {
    const zoom = panZoom(camp, view);
    const spanX = view.width / zoom;
    const spanY = view.height / zoom;
    const left = keep(0, camp.width, spanX);
    const right = keep(camp.width, camp.width, spanX);
    const top = keep(0, camp.height, spanY);
    const bottom = keep(camp.height, camp.height, spanY);
    const [far, near] = focus.x > camp.width / 2 ? [left, right] : [right, left];
    return [{ x: far, y: top }, { x: near, y: top }, { x: near, y: bottom }, { x: far, y: bottom }, focus];
}

/** The point `along` (0 to 1) of the way along a route, at a steady pace. */
function along(route: readonly Point[], fraction: number): Point {
    const lengths = route.slice(1).map((p, i) => Math.hypot(p.x - route[i].x, p.y - route[i].y));
    const total = lengths.reduce((a, b) => a + b, 0);
    let left = clamp01(fraction) * total;
    for (let i = 0; i < lengths.length; i += 1) {
        if (left <= lengths[i] || i === lengths.length - 1) {
            const u = lengths[i] === 0 ? 1 : Math.min(1, left / lengths[i]);
            return { x: lerp(route[i].x, route[i + 1].x, u), y: lerp(route[i].y, route[i + 1].y, u) };
        }
        left -= lengths[i];
    }
    return route[route.length - 1];
}

/** The shot `seconds` into the opening. `camp` is the camp's size in pixels and `focus` the front of Nour's tent. */
export function openingShot(seconds: number, camp: View, focus: Point, view: View): Shot {
    const t = Math.max(0, seconds);
    const pan = panZoom(camp, view);
    if (t < OPENING_PAN) {
        const at = along(panRoute(camp, focus, view), smooth(t / OPENING_PAN));
        return { place: "camp", x: at.x, y: at.y, zoom: pan, dark: 1 - clamp01(t / FADE_IN) };
    }
    if (t < OPENING_PAN + OPENING_ZOOM) {
        const u = smooth((t - OPENING_PAN) / OPENING_ZOOM);
        return { place: "camp", x: focus.x, y: focus.y, zoom: lerp(pan, pan * ZOOM_IN, u), dark: clamp01((u - 0.5) * 2) };
    }
    const after = t - OPENING_PAN - OPENING_ZOOM;
    return { place: "tent", x: focus.x, y: focus.y, zoom: 1, dark: 1 - clamp01(after / TENT_FADE) };
}
