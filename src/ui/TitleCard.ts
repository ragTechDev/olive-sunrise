import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { faviconRaster } from "../favicon.ts";
import { el, type Component } from "./dom.ts";
import "./TitleCard.css";

/** How long the name stays up at the start, in seconds, before it fades. */
export const TITLE_SECONDS = 5;

/**
 * The game's name with its olive, at the top of the picture when the game opens. It fades after a few seconds so the picture is the whole
 * screen.
 */
export function TitleCard(parent: HTMLElement): Component {
    const root = el("div", "title-card", parent);
    const canvas = el("canvas", "title-card__icon", root);
    const icon = faviconRaster();
    canvas.width = icon.width;
    canvas.height = icon.height;
    const ctx = canvas.getContext("2d");
    if (ctx) drawRaster(ctx, icon, 0, 0);
    el("span", "title-card__name", root).textContent = "Olive Sunrise";
    let begun = -1;
    return {
        root,
        update(story, now) {
            if (begun < 0) begun = now;
            const age = now - begun;
            root.hidden = story.mapOpen || age > (TITLE_SECONDS + 1) * 1000;
            root.toggleAttribute("data-fading", age > TITLE_SECONDS * 1000);
        }
    };
}
