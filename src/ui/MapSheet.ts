import { buildMap } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { THEME, overviewMap } from "../maps.ts";
import { el, type Component } from "./dom.ts";
import { createPaper, fitPaper } from "./paper.ts";
import "./paper.css";
import "./MapSheet.css";

/**
 * The neighbour's map, on paper: a tiny world built with the same kit, the ruined house on the left and the camp on the right. It opens from the
 * icon in the corner (or with M). Clicking the house, or pressing A, takes Nour there. This is the one component that acts on the story, and only
 * through `markHouse` and `markCamp`.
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
    const house = el("button", "map-sheet__house", world);
    house.type = "button";
    house.setAttribute("aria-label", "Your old house");
    el("span", "map-sheet__label", house).textContent = "Your house";
    const tents = el("button", "map-sheet__camp", world);
    tents.type = "button";
    tents.setAttribute("aria-label", "The camp");
    el("span", "map-sheet__label", tents).textContent = "The camp";
    el("p", "map-sheet__hint", root).textContent = "Click a place to go there. B or M closes the map.";
    let story: import("../story.ts").Story | undefined;
    house.addEventListener("click", () => story?.markHouse());
    tents.addEventListener("click", () => story?.markCamp());
    return {
        root,
        update(next) {
            story = next;
            root.hidden = !next.mapOpen;
        }
    };
}
