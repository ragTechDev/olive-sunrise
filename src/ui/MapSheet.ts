import { buildMap, toMapVariant, type TileMap } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { MAP_AREAS, SEA, THEME, WORLD, baseMap, camp, courtyard, seaMap } from "../places/index.ts";
import { isTouch } from "../touch.ts";
import { el, type Component } from "./dom.ts";
import { createPaper, fitPaper } from "./paper.ts";
import "./paper.css";
import "./MapSheet.css";

/** The pixels a tile has on the map: the kit's 8x8 size, so the buildings stay small on a big sheet. */
const MAP_TILE = 8;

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

/** A map drawn at 8 pixels a tile onto its own canvas. */
const paintMap = (map: TileMap): HTMLCanvasElement => {
    const canvas = document.createElement("canvas");
    const raster = toMapVariant(buildMap(map, THEME, undefined, { edges: "soft" }), { size: MAP_TILE });
    canvas.width = raster.width;
    canvas.height = raster.height;
    const ctx = canvas.getContext("2d");
    if (ctx) drawRaster(ctx, raster, 0, 0);
    return canvas;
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
    const ground = paintMap(baseMap);
    ground.className = "map-sheet__image";
    world.append(ground);
    // The sea, with an uneven shore on its west side only: it runs off the other three edges of the sheet.
    const sea = paintMap(seaMap);
    sea.className = "map-sheet__layer";
    place(sea, SEA.x, SEA.y, SEA.width, SEA.height);
    mask(sea, blobMask(SEA.width, SEA.height, { inset: 6 * MAP_TILE, spread: 0.3, soft: 0.03, seed: 5 }));
    world.append(sea);
    let story: import("../story/index.ts").Story | undefined;
    for (const [index, area] of MAP_AREAS.entries()) {
        if (area.open) {
            // The game's own map of this place, soft at its edges so it settles into the ground round it.
            const layer = paintMap(area.id === "house" ? courtyard() : camp());
            layer.className = "map-sheet__layer";
            place(layer, area.x, area.y, area.width, area.height);
            mask(layer, blobMask(area.width, area.height, { inset: MAP_TILE, spread: 0.12, soft: 0.035, seed: 20 + index }));
            world.append(layer);
            const button = el("button", `map-sheet__area map-sheet__area--${area.id}`, world);
            button.type = "button";
            place(button, area.x, area.y, area.width, area.height);
            // A name on a little piece of paper, like the dialogue box.
            const label = el("span", "map-sheet__label", button);
            fitPaper(createPaper(label, 90 + index), label);
            el("span", "map-sheet__name", label).textContent = area.name;
            button.setAttribute("aria-label", area.name);
            button.addEventListener("click", () => (area.id === "house" ? story?.markHouse() : story?.markCamp()));
        }
    }
    // The fog over every locked place, sepia, with one soft and uneven edge all round: no names, and nothing to click.
    const fog = el("div", "map-sheet__fog", world);
    fog.setAttribute("aria-hidden", "true");
    mask(
        fog,
        fogMask(
            MAP_AREAS.filter((a) => !a.open),
            1,
            9
        )
    );
    const hint = el("p", "map-sheet__hint", root);
    return {
        root,
        update(next) {
            story = next;
            root.hidden = !next.mapOpen;
            hint.textContent = isTouch()
                ? "Tap the camp or your house to go there. B or Start closes the map."
                : "Click the camp or your house to go there. B or M closes the map.";
        }
    };
}
