import { buildIcon } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { el, type Component } from "./dom.ts";
import { staminaView } from "./view.ts";
import "./StaminaMeter.css";

/** Nour's stamina as a row of olives straight on the game, with no panel behind them: full ones and faded ones. It appears the first time she eats. */
export function StaminaMeter(parent: HTMLElement, total = 10): Component {
    const root = el("div", "stamina-meter", parent);
    root.hidden = true;
    root.setAttribute("role", "img");
    const row = el("div", "stamina-meter__row", root);
    const icon = buildIcon("olive");
    const olives = Array.from({ length: total }, () => {
        const canvas = el("canvas", "stamina-meter__olive", row);
        canvas.width = icon.width;
        canvas.height = icon.height;
        const ctx = canvas.getContext("2d");
        if (ctx) drawRaster(ctx, icon, 0, 0);
        return canvas;
    });
    let shown = -1;
    return {
        root,
        update(story) {
            const view = staminaView(story);
            root.hidden = !view.visible;
            if (view.full === shown) return;
            shown = view.full;
            root.setAttribute("aria-label", view.summary);
            // A whole olive for each full one, a half-faded one for a part, and a faded one for each she has spent.
            olives.forEach((olive, i) => {
                olive.classList.toggle("stamina-meter__olive--empty", i >= Math.ceil(view.full));
                olive.classList.toggle("stamina-meter__olive--part", i < Math.ceil(view.full) && i + 1 > view.full);
            });
        }
    };
}
