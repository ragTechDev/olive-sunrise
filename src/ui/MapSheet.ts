import {
    buildMap,
    defineMap,
    buildingBox,
    mapTileSize,
    paintBank,
    paintShore,
    shoreColors,
    softenGround,
    tentBox,
    toMapVariant,
    townTileset,
    type Raster,
    type TileMap
} from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import {
    MAP_AREAS,
    MAP_NODES,
    MAP_ROUTES,
    THEME,
    WORLD,
    baseMap,
    camp,
    campLandRows,
    courtyard,
    courtyardRows,
    reachable,
    routePath,
    routeOpen,
    seaMap,
    MAP_TILE,
    inStream,
    isSea,
    GROUND_RANKS,
    groundLook,
    laySea
} from "../places/index.ts";
import type { Travel, Unlock } from "../places/index.ts";
import { isTouch } from "../touch.ts";
import { el, type Component } from "./dom.ts";
import { createPaper, fitPaper } from "./paper.ts";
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

/** A box in map pixels that the mask must always cover, so nothing standing there is cut off. */
export interface Keep {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
}

interface Blob {
    /** How far the shape is held in from the box, in map pixels. */
    readonly inset: number;
    /** How far noise pushes its edge about, as a share of the smaller side. */
    readonly spread: number;
    readonly seed: number;
}

/**
 * An irregular, crisp-edged blob as an image mask, for a box of `width` by `height` tiles: a rectangle pushed about by noise, with every
 * pixel of the edge wholly in or wholly out (no blur),
 * so nothing made with it has a straight edge. `seed` makes each one different but the same every time.
 */
export function blobMask(width: number, height: number, { inset, spread, seed }: Blob, keep: readonly Keep[] = []): string {
    const w = width * MAP_TILE;
    const h = height * MAP_TILE;
    const small = Math.min(w, h);
    const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="none">` +
        `<filter id="f" x="-30%" y="-30%" width="160%" height="160%">` +
        `<feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="${seed}" result="n"/>` +
        `<feDisplacementMap in="SourceGraphic" in2="n" scale="${Math.round(small * spread)}" xChannelSelector="R" yChannelSelector="G" result="d"/>` +
        `<feComponentTransfer in="d"><feFuncA type="discrete" tableValues="0 1"/></feComponentTransfer></filter>` +
        `<rect x="${inset}" y="${inset}" width="${w - inset * 2}" height="${h - inset * 2}" rx="${Math.round(small * 0.2)}" fill="black" filter="url(#f)"/>` +
        keep.map((k) => `<rect x="${k.x}" y="${k.y}" width="${k.width}" height="${k.height}" fill="black"/>`).join("") +
        `</svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** The boxes of everything that stands on a place's map (tents, buildings, objects), a tile wider all round, in map pixels. */
const standing = (map: TileMap, unit = MAP_TILE): Keep[] => {
    const box = (x: number, y: number, w: number, h: number): Keep => ({
        x: (x - 1) * unit,
        y: (y - 1) * unit,
        width: (w + 2) * unit,
        height: (h + 2) * unit
    });
    return [
        ...map.tents.map((t) => box(t.x, t.y, tentBox(t.config).width, tentBox(t.config).height)),
        ...map.buildings.map((b) => box(b.x, b.y, buildingBox(b.config).width, buildingBox(b.config).height)),
        ...map.objects.map((o) => box(o.x - 1, o.y - 1, 3, 3))
    ];
};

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
/**
 * A place's own map with the boundaries between its kinds of ground (bare earth, the beaten path) rounded and rimmed, like the sheet's
 * ground: its tents, buildings and things are left as they are.
 */
const paintPlace = (
    map: TileMap,
    rows: readonly string[],
    canvas: HTMLCanvasElement = document.createElement("canvas")
): HTMLCanvasElement => {
    const kind: Record<string, number> = { N: 0, p: 1 };
    const kindOf = (x: number, y: number): number =>
        kind[rows[Math.floor(y / (2 * MAP_TILE))]?.[Math.floor(x / (2 * MAP_TILE))] ?? ""] ?? -1;
    const bare = defineMap(townTileset, rows, []);
    return drawOn(canvas, softenGround(rasterOf(map), rasterOf(bare), kindOf, [1, 0], { maxColors: 250 }));
};
let seaRaster: Raster | undefined;
/** The whole sheet's ground: the land, the sea laid in east of the smooth coast, and the shore drawn along the coast by the kit (wet sand, foam, shallows). */
const paintGround = (unlocked: readonly Unlock[], canvas: HTMLCanvasElement): HTMLCanvasElement => {
    const bridged = unlocked.includes("orchard");
    const { ground, kindOf } = groundLook(unlocked);
    // The boundaries between kinds of ground are rounded off and rimmed (the kit's `softenGround`) before the sea is laid in.
    const soft = softenGround(rasterOf(baseMap(unlocked)), rasterOf(ground), kindOf, GROUND_RANKS, { maxColors: 230 });
    seaRaster ??= rasterOf(seaMap);
    const water = (x: number, y: number) => isSea(x, y, bridged);
    const shore = paintShore(laySea(soft, seaRaster, bridged), water, shoreColors(THEME), { reach: 7, wet: 2 });
    // The stream (not the sea) is cut into the ground: an earth wall along each bank.
    return drawOn(
        canvas,
        paintBank(shore, rasterOf(ground), (x, y) => inStream(x, y, bridged), { depth: 2 })
    );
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
 * them with soft, uneven edges; the sea runs down the east side; the other places show as they are, with no names, and are reached by their routes. It
 * opens from the icon in the corner (or with M). Clicking the house or the camp, or pressing A for the house, takes Nour there. This is
 * the one component that acts on the story, and only through `markHouse` and `markCamp`.
 */
export function MapSheet(parent: HTMLElement): Component {
    const root = el("aside", "map-sheet", parent);
    root.hidden = true;
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", "Map");
    // Painting the whole world takes the better part of a second or more, and the map is not wanted until Nour has it, so it is not built
    // while the opening plays (the pan would stall), nor while the family speaks in the tent (their words would stop for a second): it is built
    // when the page is idle once Nour has left the tent, or at once if it is asked for sooner.
    let update: ((story: import("../story/index.ts").Story) => void) | undefined;
    let scheduled = false;
    const build = (unlocked: readonly Unlock[] = ["start"]) => {
        if (!update) update = buildSheet(root, unlocked);
    };
    const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 500));
    return {
        root,
        update(story) {
            if (!update && (story.hasMap || story.mapOpen)) build(story.unlocked);
            else if (!update && !scheduled && story.openingTime === undefined && story.phase !== "tent") {
                scheduled = true;
                idle(() => build(), { timeout: 8000 });
            }
            update?.(story);
        }
    };
}

/** The sheet itself: paper, the ground of the world, the places, the routes and Nour's head. Returns what to do each frame. */
function buildSheet(root: HTMLElement, unlocked: readonly Unlock[]): (story: import("../story/index.ts").Story) => void {
    fitPaper(createPaper(root, 83), root);
    el("p", "map-sheet__title", root).textContent = "The committee's map";
    const world = el("div", "map-sheet__world", root);
    // The ground of the whole sheet; it sets the sheet's size and shape.
    const ground = paintGround(unlocked, document.createElement("canvas"));
    let painted = unlocked.join();
    ground.className = "map-sheet__image";
    world.append(ground);
    let story: import("../story/index.ts").Story | undefined;
    for (const [index, area] of MAP_AREAS.entries()) {
        if (area.id === "house" || area.id === "camp") {
            // The game's own map of this place, soft at its edges so it settles into the ground round it.
            // Tent City is bigger than the box it has on the sheet (the sea is the sheet's own there): its picture is shown smaller to fit, and the boxes
            // that keep its tents from being cut off are in the box's own pixels.
            const rows = area.id === "house" ? courtyardRows : campLandRows;
            const map = area.id === "house" ? courtyard() : camp(campLandRows);
            const unit = (area.width * MAP_TILE) / mapTileSize(map).width;
            const layer = paintPlace(map, rows);
            layer.className = "map-sheet__layer";
            place(layer, area.x, area.y, area.width, area.height);
            mask(layer, blobMask(area.width, area.height, { inset: MAP_TILE, spread: 0.12, seed: 20 + index }, standing(map, unit)));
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
    // The head is over the place being chosen: when the choice changes it simply appears at the next place.
    const centreOf = (id: Travel): [number, number] => {
        const a = MAP_AREAS.find((area) => area.id === id);
        return a ? [a.x + a.width / 2, a.y + a.height / 2] : [0, 0];
    };
    const putHead = (to: Travel) => {
        const [x, y] = centreOf(to);
        head.style.left = `${(x / WORLD.width) * 100}%`;
        head.style.top = `${(y / WORLD.height) * 100}%`;
    };
    let heading: Travel = "camp";
    putHead(heading);
    let shown = "";
    const refresh = (unlocked: readonly Unlock[]) => {
        const key = unlocked.join();
        if (key === shown) return;
        shown = key;
        if (key !== painted) paintGround(unlocked, ground);
        painted = key;
        const open = reachable(unlocked);
        routes.replaceChildren();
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
            add("path", { d: penPath(routePath(route), 200 + i), class: `map-sheet__route map-sheet__route--${state}` });
            if (state === "open") {
                add("path", { d: penPath(routePath(route), 300 + i), class: "map-sheet__route map-sheet__route--again" });
                // A small cross in the same pen at each end of the line.
                const ends = routePath(route);
                const r = random(600 + i);
                const j = () => (r() - 0.5) * 1.2;
                for (const [x, y] of [ends[0], ends[ends.length - 1]])
                    add("path", {
                        d: `M${px(x) - 2.6 + j()},${px(y) - 2.6 + j()}L${px(x) + 2.6 + j()},${px(y) + 2.6 + j()}M${px(x) + 2.6 + j()},${px(y) - 2.6 + j()}L${px(x) - 2.6 + j()},${px(y) + 2.6 + j()}`,
                        class: "map-sheet__end"
                    });
            } else {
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
            if (here === "open") continue; // an open place is marked by the crosses where its routes end
            add("circle", {
                cx: String(px(node.x)),
                cy: String(px(node.y)),
                r: node.kind === "place" ? "3" : "1.6",
                class: `map-sheet__node map-sheet__node--${here} map-sheet__node--${node.kind}`
            });
        }
    };
    const hint = el("p", "map-sheet__hint", root);
    return (next) => {
        {
            story = next;
            refresh(next.unlocked);
            if (next.mapCursor !== heading) putHead((heading = next.mapCursor));
            root.hidden = !next.mapOpen;
            hint.textContent = isTouch()
                ? "Tap a place to go there, or move the head and press A. B or Start closes the map."
                : "Click a place, or move the head with the arrow keys and press A. B or M closes the map.";
        }
    };
}
