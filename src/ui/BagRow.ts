import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import type { Story } from "../story/index.ts";
import { el, type Component } from "./dom.ts";
import { thingRaster } from "./thing.ts";
import { bagView } from "./view.ts";
import "./BagRow.css";

/** What Nour carries, as small icons with counts in a row at the top left, straight on the game with no panel. It appears with the first thing she picks up. */
export function BagRow(parent: HTMLElement): Component {
    const root = el("div", "bag-row", parent);
    root.hidden = true;
    root.setAttribute("role", "status");
    root.addEventListener("click", () => story?.toggleBag());
    let story: Story | undefined;
    let shown = "";
    return {
        root,
        update(current) {
            story = current;
            const view = bagView(current);
            root.hidden = !view.visible;
            if (view.summary === shown) return;
            shown = view.summary;
            root.setAttribute("aria-label", view.summary);
            root.replaceChildren();
            for (const thing of view.things) {
                const item = el("span", `bag-row__item bag-row__item--${thing.id}`, root);
                const canvas = el("canvas", "bag-row__icon", item);
                const icon = thingRaster(thing.id);
                canvas.width = icon.width;
                canvas.height = icon.height;
                const ctx = canvas.getContext("2d");
                if (ctx) drawRaster(ctx, icon, 0, 0);
                el("span", "bag-row__count", item).textContent = String(thing.count);
            }
        }
    };
}
