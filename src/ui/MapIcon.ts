import { buildIcon } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { el, type Component } from "./dom.ts";
import "./MapIcon.css";

/** The map in Nour's pocket, as an icon in the corner once Huda has passed it to her. Click it (or press M) to open the map. */
export function MapIcon(parent: HTMLElement): Component {
    const root = el("button", "map-icon", parent);
    root.type = "button";
    root.hidden = true;
    root.setAttribute("aria-label", "Open the map");
    const canvas = el("canvas", "map-icon__image", root);
    const icon = buildIcon("willage_map");
    canvas.width = icon.width;
    canvas.height = icon.height;
    const ctx = canvas.getContext("2d");
    if (ctx) drawRaster(ctx, icon, 0, 0);
    el("span", "map-icon__key", root).textContent = "M";
    let story: import("../story.ts").Story | undefined;
    root.addEventListener("click", () => {
        story?.toggleMap();
        root.blur();
    });
    return {
        root,
        update(next) {
            story = next;
            root.hidden = !next.hasMap;
        }
    };
}
