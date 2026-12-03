import { buildMap, mapTileSize } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { MAP_AREAS, THEME, overviewMap } from "../maps.ts";
import { el, type Component } from "./dom.ts";
import { createPaper, fitPaper } from "./paper.ts";
import "./paper.css";
import "./MapSheet.css";

/**
 * The neighbour's map, on paper: a big world built with the same kit. The camp (a small tent) and the old house (a small ruin) are open; the other
 * places are fogged over and locked. It opens from the icon in the corner (or with M). Clicking the house or the camp, or pressing A for the house,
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
    const raster = buildMap(overviewMap, THEME);
    canvas.width = raster.width;
    canvas.height = raster.height;
    const ctx = canvas.getContext("2d");
    if (ctx) drawRaster(ctx, raster, 0, 0);
    const size = mapTileSize(overviewMap);
    let story: import("../story.ts").Story | undefined;
    for (const area of MAP_AREAS) {
        const box = area.open ? el("button", `map-sheet__area map-sheet__area--${area.id}`, world) : el("div", "map-sheet__area map-sheet__area--locked", world);
        box.style.left = `${(area.x / size.width) * 100}%`;
        box.style.top = `${(area.y / size.height) * 100}%`;
        box.style.width = `${(area.width / size.width) * 100}%`;
        box.style.height = `${(area.height / size.height) * 100}%`;
        const label = el("span", "map-sheet__label", box);
        if (area.open) {
            (box as HTMLButtonElement).type = "button";
            label.textContent = area.name;
            box.setAttribute("aria-label", area.name);
            box.addEventListener("click", () => (area.id === "house" ? story?.markHouse() : story?.markCamp()));
        } else {
            el("span", "map-sheet__lock", box);
            label.textContent = area.name;
            box.setAttribute("aria-label", `${area.name}, locked`);
            box.title = "Not yet";
        }
    }
    el("p", "map-sheet__hint", root).textContent = "Click the camp or your house to go there. The rest is still locked. B or M closes the map.";
    return {
        root,
        update(next) {
            story = next;
            root.hidden = !next.mapOpen;
        }
    };
}
