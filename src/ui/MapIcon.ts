import * as textEn from "./text.ts";
import { buildIcon } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { el, type Component } from "./dom.ts";
import "./MapIcon.css";
import { words } from "../i18n/index.ts";

const text = words(textEn);

/** The map in Nour's pocket, as an icon beside the coins once Huda has passed it to her. Click it (or press M) to open the map. */
export function MapIcon(parent: HTMLElement): Component {
    const root = el("button", "map-icon", parent);
    root.type = "button";
    root.hidden = true;
    root.setAttribute("aria-label", text.MAP_SHEET.open);
    const canvas = el("canvas", "map-icon__image", root);
    const icon = buildIcon("willage_map");
    canvas.width = icon.width;
    canvas.height = icon.height;
    const ctx = canvas.getContext("2d");
    if (ctx) drawRaster(ctx, icon, 0, 0);
    let story: import("../story/index.ts").Story | undefined;
    root.addEventListener("click", () => {
        story?.toggleMap();
        root.blur();
    });
    return {
        root,
        update(next) {
            story = next;
            // Its place is kept from the moment she has the map, so the map can fly to where it will be; it shows once the map lands.
            root.hidden = !next.hasMap;
            root.style.opacity = next.mapIconShown ? "1" : "0";
            root.style.pointerEvents = next.mapIconShown ? "" : "none";
        }
    };
}
