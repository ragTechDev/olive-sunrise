import { buildMap, mapTileSize, toMapVariant } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { MAP_AREAS, THEME, overviewMap } from "../maps.ts";
import { el, type Component } from "./dom.ts";
import { createPaper, fitPaper } from "./paper.ts";
import "./paper.css";
import "./MapSheet.css";

/**
 * An irregular, soft-edged blob to use as a fog's mask: a rectangle that covers the area and a little more, pushed about by noise and blurred, so the
 * fog has no straight edge. `seed` makes each area's edge different but the same every time. `pad` is the margin round the area, in tiles.
 */
export function fogMask(width: number, height: number, pad: number, seed: number): string {
    const w = (width + pad * 2) * 8;
    const h = (height + pad * 2) * 8;
    const small = Math.min(w, h);
    const inset = pad * 8 * 0.5;
    const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="none">` +
        `<filter id="f" x="-30%" y="-30%" width="160%" height="160%">` +
        `<feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="${seed}" result="n"/>` +
        `<feDisplacementMap in="SourceGraphic" in2="n" scale="${Math.round(small * 0.45)}" xChannelSelector="R" yChannelSelector="G" result="d"/>` +
        `<feGaussianBlur in="d" stdDeviation="${Math.round(small * 0.06)}"/></filter>` +
        `<rect x="${inset}" y="${inset}" width="${w - inset * 2}" height="${h - inset * 2}" rx="${Math.round(small * 0.2)}" fill="black" filter="url(#f)"/></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/**
 * The neighbour's map, on paper: a big world built with the same kit. The camp (a small tent) and the old house (a small ruin) are open; the other
 * places are sepia and fogged over, with no names. It opens from the icon in the corner (or with M). Clicking the house or the camp, or pressing A for the house,
 * takes Nour there. This is the one component that acts on the story, and only through `markHouse` and `markCamp`.
 */
export function MapSheet(parent: HTMLElement): Component {
    const root = el("aside", "map-sheet", parent);
    root.hidden = true;
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", "Map");
    fitPaper(createPaper(root, 83), root);
    el("p", "map-sheet__title", root).textContent = "The neighbour's map";
    const world = el("div", "map-sheet__world", root);
    const canvas = el("canvas", "map-sheet__image", world);
    // 8 pixels a tile, so the buildings are small on the big map.
    const raster = toMapVariant(buildMap(overviewMap, THEME), { size: 8 });
    canvas.width = raster.width;
    canvas.height = raster.height;
    const ctx = canvas.getContext("2d");
    if (ctx) drawRaster(ctx, raster, 0, 0);
    const size = mapTileSize(overviewMap);
    let story: import("../story.ts").Story | undefined;
    for (const [index, area] of MAP_AREAS.entries()) {
        const box = area.open ? el("button", `map-sheet__area map-sheet__area--${area.id}`, world) : el("div", "map-sheet__area map-sheet__area--locked", world);
        // A fog reaches a little past its area, so its soft edge is not the area's rectangle.
        const pad = area.open ? 0 : Math.round(Math.min(area.width, area.height) * 0.14);
        box.style.left = `${((area.x - pad) / size.width) * 100}%`;
        box.style.top = `${((area.y - pad) / size.height) * 100}%`;
        box.style.width = `${((area.width + pad * 2) / size.width) * 100}%`;
        box.style.height = `${((area.height + pad * 2) / size.height) * 100}%`;
        if (area.open) {
            // A name on a little piece of paper, like the dialogue box.
            (box as HTMLButtonElement).type = "button";
            const label = el("span", "map-sheet__label", box);
            fitPaper(createPaper(label, 90 + index), label);
            el("span", "map-sheet__name", label).textContent = area.name;
            box.setAttribute("aria-label", area.name);
            box.addEventListener("click", () => (area.id === "house" ? story?.markHouse() : story?.markCamp()));
        } else {
            // Locked: sepia and fog with an uneven edge, and no name on it.
            box.setAttribute("aria-label", "Locked");
            const mask = fogMask(area.width, area.height, pad, 3 + index * 7);
            box.style.maskImage = mask;
            box.style.setProperty("-webkit-mask-image", mask);
        }
    }
    el("p", "map-sheet__hint", root).textContent = "Click the camp or your house to go there. B or M closes the map.";
    return {
        root,
        update(next) {
            story = next;
            root.hidden = !next.mapOpen;
        }
    };
}
