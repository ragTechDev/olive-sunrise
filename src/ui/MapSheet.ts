import { buildMap, paintShore, shoreColors, toMapVariant, type Raster, type TileMap } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import {
    MAP_AREAS,
    MAP_NODES,
    MAP_ROUTES,
    THEME,
    WORLD,
    baseMap,
    camp,
    courtyard,
    reachable,
    routePath,
    routeOpen,
    seaMap,
    MAP_TILE,
    isSea,
    laySea
} from "../places/index.ts";
import type { Travel, Unlock } from "../places/index.ts";
import { isTouch } from "../touch.ts";
import { el, type Component } from "./dom.ts";
import { createPaper, fitPaper } from "./paper.ts";
import { along, averaged, centreOf, headRoute, nearest } from "./headPath.ts";
import { paintPortrait } from "./portraits.ts";
import { random } from "./sketch.ts";
import "./paper.css";
import "./MapSheet.css";

/** The pixels a tile has on the map: the kit's 8x8 size, so the buildings stay small on a big sheet. */
const SVG = "http://www.w3.org/2000/svg";

/** A soft curve through points in map pixels: joined through their midpoints, so it has no corners. */
export function curve(pts: readonly (readonly [number, number])[]): string {
    if (pts.length < 3) return `M${pts.map(([x, y]) => `${x},${y}`).join("L")}`;
    let d = `M${pts[0][0]},${pts[0][1]}`;
    for (let i = 1; i < pts.length - 1; i += 1) {
        const [x, y] = pts[i];
        const [nx, ny] = pts[i + 1];
        d += `Q${x},${y} ${(x + nx) / 2},${(y + ny) / 2}`;
    }
    const last = pts[pts.length - 1];
    return `${d}L${last[0]},${last[1]}`;
}

/**
 * A way as a pen would draw it: a point every few tiles, each pushed about by a hair so the line is never quite true, then curved.
 * `seed` makes each route's wobble its own and the same every time.
 */
export function penPath(tiles: readonly (readonly [number, number])[], seed: number): string {
    const rand = random(seed);
    const px = (n: number) => n * MAP_TILE + MAP_TILE / 2;
    const last = tiles.length - 1;
    const pts = tiles
        .filter((_, i) => i % 3 === 0 || i === last)
        .map(([x, y], i, all) => {
            const end = i === 0 || i === all.length - 1;
            return [px(x) + (end ? 0 : (rand() - 0.5) * 2.2), px(y) + (end ? 0 : (rand() - 0.5) * 2.2)] as const;
        });
    return curve(pts);
}

interface Blob {
    /** How far the shape is held in from the box, in map pixels. */
    readonly inset: number;
    /** How far noise pushes its edge about, as a share of the smaller side. */
    readonly spread: number;
    /** How soft the edge is, as a share of the smaller side. */
    readonly soft: number;
    readonly seed: number;
}

/**
 * An irregular, soft-edged blob as an image mask, for a box of `width` by `height` tiles: a rectangle pushed about by noise and blurred,
 * so nothing made with it has a straight edge. `seed` makes each one different but the same every time.
 */
export function blobMask(width: number, height: number, { inset, spread, soft, seed }: Blob): string {
    const w = width * MAP_TILE;
    const h = height * MAP_TILE;
    const small = Math.min(w, h);
    const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="none">` +
        `<filter id="f" x="-30%" y="-30%" width="160%" height="160%">` +
        `<feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="${seed}" result="n"/>` +
        `<feDisplacementMap in="SourceGraphic" in2="n" scale="${Math.round(small * spread)}" xChannelSelector="R" yChannelSelector="G" result="d"/>` +
        `<feGaussianBlur in="d" stdDeviation="${Math.max(1, Math.round(small * soft))}"/></filter>` +
        `<rect x="${inset}" y="${inset}" width="${w - inset * 2}" height="${h - inset * 2}" rx="${Math.round(small * 0.2)}" fill="black" filter="url(#f)"/></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/**
 * One mask for all the fog on the sheet: every locked place as a rounded patch, pushed about by noise and blurred together, so the fog
 * has no straight edge anywhere. It is made for the whole sheet, not for each place, so an edge is never cut off by a box. A patch that
 * touches the sheet's edge runs on past it, so the fog goes right up to the border.
 */
export function fogMask(areas: readonly { x: number; y: number; width: number; height: number }[], pad: number, seed: number): string {
    const w = WORLD.width * MAP_TILE;
    const h = WORLD.height * MAP_TILE;
    const run = 40;
    const rects = areas
        .map((a) => {
            const left = a.x <= 0 ? -run : (a.x - pad) * MAP_TILE;
            const top = a.y <= 0 ? -run : (a.y - pad) * MAP_TILE;
            const right = a.x + a.width >= WORLD.width ? w + run : (a.x + a.width + pad) * MAP_TILE;
            const bottom = a.y + a.height >= WORLD.height ? h + run : (a.y + a.height + pad) * MAP_TILE;
            const round = Math.round(Math.min(right - left, bottom - top) * 0.22);
            return `<rect x="${left}" y="${top}" width="${right - left}" height="${bottom - top}" rx="${round}" fill="black"/>`;
        })
        .join("");
    const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="none">` +
        `<filter id="f" filterUnits="userSpaceOnUse" x="-100" y="-100" width="${w + 200}" height="${h + 200}">` +
        `<feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="3" seed="${seed}" result="n"/>` +
        `<feDisplacementMap in="SourceGraphic" in2="n" scale="38" xChannelSelector="R" yChannelSelector="G" result="d"/>` +
        `<feGaussianBlur in="d" stdDeviation="7"/></filter><g filter="url(#f)">${rects}</g></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

const mask = (node: HTMLElement, image: string) => {
    node.style.maskImage = image;
    node.style.setProperty("-webkit-mask-image", image);
};

/** A map drawn at 8 pixels a tile onto a canvas (its own, unless one is given). */
const rasterOf = (map: TileMap): Raster => toMapVariant(buildMap(map, THEME, undefined, { edges: "soft" }), { size: MAP_TILE });
const drawOn = (canvas: HTMLCanvasElement, raster: Raster): HTMLCanvasElement => {
    canvas.width = raster.width;
    canvas.height = raster.height;
    const ctx = canvas.getContext("2d");
    if (ctx) drawRaster(ctx, raster, 0, 0);
    return canvas;
};
const paintMap = (map: TileMap, canvas: HTMLCanvasElement = document.createElement("canvas")): HTMLCanvasElement =>
    drawOn(canvas, rasterOf(map));
let seaRaster: Raster | undefined;
/** The whole sheet's ground: the land, the sea laid in east of the smooth coast, and the shore drawn along the coast by the kit (wet sand, foam, shallows). */
const paintGround = (map: TileMap, canvas: HTMLCanvasElement): HTMLCanvasElement => {
    seaRaster ??= rasterOf(seaMap);
    const coast = paintShore(laySea(rasterOf(map), seaRaster), isSea, shoreColors(THEME), { reach: 7, wet: 2 });
    return drawOn(canvas, coast);
};

/** Puts a box on the sheet at a place in tiles, as shares of the sheet so it scales with it. */
const place = (node: HTMLElement, x: number, y: number, width: number, height: number) => {
    node.style.left = `${(x / WORLD.width) * 100}%`;
    node.style.top = `${(y / WORLD.height) * 100}%`;
    node.style.width = `${(width / WORLD.width) * 100}%`;
    node.style.height = `${(height / WORLD.height) * 100}%`;
};

/**
 * The committee's map of the safe paths, on paper: the real world seen from above, all of it drawn from the game's own maps (tiles,
 * things, tents) at 8 pixels a tile. The camp and the old house are the camp and house maps themselves, blended into the ground round
 * them with soft, uneven edges; the sea runs down the east side; the other places are sepia, fogged over and locked, with no names. It
 * opens from the icon in the corner (or with M). Clicking the house or the camp, or pressing A for the house, takes Nour there. This is
 * the one component that acts on the story, and only through `markHouse` and `markCamp`.
 */
export function MapSheet(parent: HTMLElement): Component {
    const root = el("aside", "map-sheet", parent);
    root.hidden = true;
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", "Map");
    fitPaper(createPaper(root, 83), root);
    el("p", "map-sheet__title", root).textContent = "The committee's map";
    const world = el("div", "map-sheet__world", root);
    // The ground of the whole sheet; it sets the sheet's size and shape.
    const ground = paintGround(baseMap(), document.createElement("canvas"));
    ground.className = "map-sheet__image";
    world.append(ground);
    let story: import("../story/index.ts").Story | undefined;
    for (const [index, area] of MAP_AREAS.entries()) {
        if (area.id === "house" || area.id === "camp") {
            // The game's own map of this place, soft at its edges so it settles into the ground round it.
            const layer = paintMap(area.id === "house" ? courtyard() : camp());
            layer.className = "map-sheet__layer";
            place(layer, area.x, area.y, area.width, area.height);
            mask(layer, blobMask(area.width, area.height, { inset: MAP_TILE, spread: 0.12, soft: 0.035, seed: 20 + index }));
            world.append(layer);
            const button = el("button", `map-sheet__area map-sheet__area--${area.id}`, world);
            button.type = "button";
            place(button, area.x, area.y, area.width, area.height);
            // The name, written on the ground by the place, not on a label.
            // A strip of paper, in pixels, with the name on it.
            const strip = el("span", "map-sheet__strip", el("span", "map-sheet__name", button));
            strip.textContent = area.name;
            button.setAttribute("aria-label", area.name);
            // The mouse (or a finger, or the keyboard's focus) puts the head over the place; a click goes there.
            const point = () => story?.pointMap(area.id as Travel);
            button.addEventListener("pointerenter", point);
            button.addEventListener("focus", point);
            button.addEventListener("click", () => story?.chooseMap(area.id as Travel));
        }
    }
    // Places no open route reaches yet keep their ground and their things, in sepia, under one soft and uneven edge: no names, nothing to click.
    const fog = el("div", "map-sheet__fog", world);
    fog.setAttribute("aria-hidden", "true");
    // The routes drawn in ink over everything: solid where open, dashed where locked, with a cross where the way is shut.
    const routes = document.createElementNS(SVG, "svg");
    routes.setAttribute("class", "map-sheet__routes");
    routes.setAttribute("viewBox", `0 0 ${WORLD.width * MAP_TILE} ${WORLD.height * MAP_TILE}`);
    routes.setAttribute("aria-hidden", "true");
    world.append(routes);
    // Nour's head over the place she is choosing, like a pin: it starts where she is, and the arrows or the mouse move it.
    const head = el("div", "map-sheet__head", world);
    head.setAttribute("aria-hidden", "true");
    const face = el("canvas", "map-sheet__face", head);
    if (paintPortrait(face, "Nour")) {
        // One screen pixel to a map pixel, so the head is about the size of a tent.
        face.style.width = `calc(var(--scale, 4) * ${face.width * 0.65}px)`;
        face.style.height = `calc(var(--scale, 4) * ${face.height * 0.65}px)`;
    }
    // The head goes from place to place along the open routes in one smooth run, eased at both ends, bouncing as it goes at a steady beat
    // (a bounce for every few tiles it covers, whatever its speed), with a squash and a puff of dust where it lands. With reduced motion it
    // simply goes there.
    const SPEED = 20; // tiles a second, at its fastest
    const BOUNCE = 3; // tiles to a bounce
    let at: [number, number] = [...centreOf("camp")];
    let heading: Travel = "camp";
    const show = (x: number, y: number, lift = 0) => {
        at = [x, y];
        head.style.left = `${(x / WORLD.width) * 100}%`;
        head.style.top = `${(y / WORLD.height) * 100}%`;
        head.style.translate = `0 calc(var(--scale, 4) * ${-lift}px)`;
        head.style.setProperty("--lift", String(lift / 5));
    };
    show(...at);
    const squash = () =>
        face.animate([{ scale: "1.25 0.72" }, { scale: "0.92 1.1" }, { scale: "1 1" }], { duration: 260, easing: "steps(3, end)" });
    const dust = () => {
        for (const dir of [-1, 1]) {
            const puff = el("i", "map-sheet__dust", head);
            puff.animate(
                [
                    { translate: `${dir * 2}px 0`, opacity: 1 },
                    { translate: `calc(var(--scale, 4) * ${dir * 7}px) calc(var(--scale, 4) * -3px)`, opacity: 0 }
                ],
                { duration: 380, easing: "steps(5, end)" }
            ).finished.then(
                () => puff.remove(),
                () => puff.remove()
            );
        }
    };
    let run = 0;
    const hopTo = (to: Travel, unlocked: readonly Unlock[]) => {
        if (to === heading) return;
        const reduced = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
        const legs = headRoute(heading, to, unlocked);
        const from = heading;
        heading = to;
        if (reduced) {
            show(...centreOf(to));
            return;
        }
        // The head rides the pen's own line: the drawn curve of each route on the way, in order, with a short straight step in from the
        // middle of each place, all in map pixels, then rounded off at the joins. If it was already moving, it carries on from where it is.
        const px = (t: readonly [number, number]): [number, number] => [t[0] * MAP_TILE, t[1] * MAP_TILE];
        const line: [number, number][] = [px(centreOf(from))];
        for (const { route, back } of legs) {
            const el = ink.get(route.id);
            if (!el) continue;
            const length = el.getTotalLength();
            const run: [number, number][] = [];
            for (let d = 0; d <= length; d += 1) {
                const p = el.getPointAtLength(d);
                run.push([p.x, p.y]);
            }
            line.push(...(back ? run.reverse() : run));
        }
        line.push(px(centreOf(to)));
        const dense: [number, number][] = [];
        for (let i = 1; i < line.length; i += 1) {
            const [x0, y0] = line[i - 1];
            const [x1, y1] = line[i];
            const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
            for (let k = 0; k < steps; k += 1) dense.push([x0 + ((x1 - x0) * k) / steps, y0 + ((y1 - y0) * k) / steps]);
        }
        dense.push(line[line.length - 1]);
        const rounded = averaged(dense, 6);
        const here = px(at);
        const way = along([here, ...rounded.slice(nearest(rounded, here))]);
        const duration = Math.max(350, (way.length / MAP_TILE / SPEED) * 1000 * 1.6);
        const mine = (run += 1);
        const begun = performance.now();
        head.classList.add("map-sheet__head--hopping");
        const frame = (now: number) => {
            if (mine !== run) return;
            const t = Math.min(1, (now - begun) / duration);
            const eased = t * t * (3 - 2 * t);
            const travelled = way.length * eased;
            const [x, y] = way.at(travelled).map((n) => n / MAP_TILE) as [number, number];
            // |sin| makes each bounce touch the ground between two arcs, and it fades out as the head slows to a stop.
            const arc = Math.abs(Math.sin((Math.PI * travelled) / (BOUNCE * MAP_TILE)));
            show(x, y, Math.round(arc * 4 * Math.min(1, Math.sin(Math.PI * t) * 3)));
            if (t < 1) return void requestAnimationFrame(frame);
            head.classList.remove("map-sheet__head--hopping");
            squash();
            dust();
        };
        requestAnimationFrame(frame);
    };
    // The pen's own line for each route, kept so the head can ride exactly on it.
    const ink = new Map<string, SVGPathElement>();
    let shown = "";
    const refresh = (unlocked: readonly Unlock[]) => {
        const key = unlocked.join();
        if (key === shown) return;
        shown = key;
        paintGround(baseMap(unlocked), ground);
        const open = reachable(unlocked);
        mask(
            fog,
            fogMask(
                MAP_AREAS.filter((a) => !open.has(a.id)),
                1,
                9
            )
        );
        routes.replaceChildren();
        ink.clear();
        // A pen's roughness for everything drawn here: a little noise pushes each line about.
        const defs = document.createElementNS(SVG, "defs");
        defs.innerHTML =
            `<filter id="map-pen" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="4" result="n"/>` +
            `<feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G"/></filter>`;
        routes.append(defs);
        const pen = document.createElementNS(SVG, "g");
        pen.setAttribute("filter", "url(#map-pen)");
        routes.append(pen);
        const px = (n: number) => n * MAP_TILE + MAP_TILE / 2;
        const add = (tag: string, attrs: Record<string, string>) => {
            const node = document.createElementNS(SVG, tag);
            for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
            pen.append(node);
            return node;
        };
        for (const [i, route] of MAP_ROUTES.entries()) {
            const state = routeOpen(route, unlocked) ? "open" : "locked";
            // A pale wash under the ink so it reads on dark ground, then the ink: a heavy stroke and a lighter one beside it, like a pen
            // gone over twice, where the way is safe; only dots where it is not yet.
            add("path", { d: penPath(routePath(route), 100 + i), class: `map-sheet__wash map-sheet__wash--${state}` });
            const line = add("path", { d: penPath(routePath(route), 200 + i), class: `map-sheet__route map-sheet__route--${state}` });
            ink.set(route.id, line as SVGPathElement);
            if (state === "open") add("path", { d: penPath(routePath(route), 300 + i), class: "map-sheet__route map-sheet__route--again" });
            else {
                const [x, y] = route.blocked.at;
                const r = random(500 + i);
                const j = () => (r() - 0.5) * 1.4;
                add("path", {
                    d: `M${px(x) - 3 + j()},${px(y) - 3 + j()}L${px(x) + 3 + j()},${px(y) + 3 + j()}M${px(x) + 3 + j()},${px(y) - 3 + j()}L${px(x) - 3 + j()},${px(y) + 3 + j()}`,
                    class: "map-sheet__block"
                });
            }
        }
        for (const node of MAP_NODES) {
            const here = open.has(node.id) ? "open" : "locked";
            add("circle", {
                cx: String(px(node.x)),
                cy: String(px(node.y)),
                r: node.kind === "place" ? "3" : "1.6",
                class: `map-sheet__node map-sheet__node--${here} map-sheet__node--${node.kind}`
            });
        }
    };
    refresh(["start"]);
    const hint = el("p", "map-sheet__hint", root);
    return {
        root,
        update(next) {
            story = next;
            refresh(next.unlocked);
            hopTo(next.mapCursor, next.unlocked);
            root.hidden = !next.mapOpen;
            hint.textContent = isTouch()
                ? "Tap a place to go there, or move the head and press A. B or Start closes the map."
                : "Click a place, or move the head with the arrow keys and press A. B or M closes the map.";
        }
    };
}
