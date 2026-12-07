// The opening shot of the day, worked out from the seconds since it began: a slow pan down the right side of the camp (the shore), a fade,
// a slow pan down the left side, a fade, a zoom in on Nour's tent that darkens as it goes, then the tent itself brightening for a quiet moment before anyone speaks. No drawing here:
// `draw.ts` paints what this says.
import { OPENING_PAN, OPENING_SIDE, OPENING_ZOOM } from "../story/ch1/opening/tent.ts";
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

/** Seconds a picture takes to come up out of the dark (and, for a pan, to go back into it), and the tent to come up after the zoom. */
const FADE_IN = 1.2;
const FADE_OUT = 1.2;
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
 * Where on the camp each pan goes, to keep to its more interesting parts and off its empty edges: how far in from the edge of the camp
 * towards its middle the view sits (0 hugs the edge, 1 is the middle), and the stretch of the way down it covers (not the whole of it).
 */
const INWARD = 0.5;
/** The first pan, down the shore side, sits closer to the edge, so slightly more of the sea and the beach shows. */
const INWARD_SHORE = 0.3;
const DOWN_FROM = 0.12;
const DOWN_TO = 0.62;

/**
 * The two slow pans down the camp, each as the middle of the picture's start and end: first the right side, with the shore, then the left
 * side. Each keeps the view inside the camp, a little in from its edge, and goes only part of the way down.
 */
export function panLegs(camp: View, view: View): { from: Point; to: Point }[] {
    const zoom = panZoom(camp, view);
    const spanX = view.width / zoom;
    const spanY = view.height / zoom;
    const top = keep(0, camp.height, spanY);
    const bottom = keep(camp.height, camp.height, spanY);
    const middle = camp.width / 2;
    return [camp.width, 0].map((side, leg) => {
        const edge = keep(side, camp.width, spanX);
        const x = lerp(edge, keep(middle, camp.width, spanX), leg === 0 ? INWARD_SHORE : INWARD);
        return { from: { x, y: lerp(top, bottom, DOWN_FROM) }, to: { x, y: lerp(top, bottom, DOWN_TO) } };
    });
}

/** The shot `seconds` into the opening. `camp` is the camp's size in pixels and `focus` the front of Nour's tent. */
export function openingShot(seconds: number, camp: View, focus: Point, view: View): Shot {
    const t = Math.max(0, seconds);
    const pan = panZoom(camp, view);
    if (t < OPENING_PAN) {
        // Two slow pans down, one for each side of the camp, each coming up out of the dark and going back into it.
        const leg = t < OPENING_SIDE ? 0 : 1;
        const local = t - leg * OPENING_SIDE;
        const { from, to } = panLegs(camp, view)[leg];
        const u = smooth(local / OPENING_SIDE);
        const dark = Math.max(1 - clamp01(local / FADE_IN), clamp01((local - (OPENING_SIDE - FADE_OUT)) / FADE_OUT));
        return { place: "camp", x: lerp(from.x, to.x, u), y: lerp(from.y, to.y, u), zoom: pan, dark };
    }
    if (t < OPENING_PAN + OPENING_ZOOM) {
        // From the dark to the tent's front, then in towards it and into the dark again.
        const local = t - OPENING_PAN;
        const u = smooth(local / OPENING_ZOOM);
        const dark = Math.max(1 - clamp01(local / FADE_IN), clamp01((u - 0.5) * 2));
        const zoom = lerp(pan, pan * ZOOM_IN, u);
        // The tent is near the top of the camp, so a tall or wide window looking at it would show the empty space beyond the map. The zoom starts from the
        // tent's place as far in as the whole view allows and ends on the tent itself, and goes between them in a straight line: that line never leaves
        // the map (the limit it keeps to eases in faster than the line does), and clamping at every step instead would bend the way into an L.
        const at = (z: number) => ({ x: keep(focus.x, camp.width, view.width / z), y: keep(focus.y, camp.height, view.height / z) });
        const from = at(pan);
        const to = at(pan * ZOOM_IN);
        return { place: "camp", x: lerp(from.x, to.x, u), y: lerp(from.y, to.y, u), zoom, dark };
    }
    const after = t - OPENING_PAN - OPENING_ZOOM;
    return { place: "tent", x: focus.x, y: focus.y, zoom: 1, dark: 1 - clamp01(after / TENT_FADE) };
}
