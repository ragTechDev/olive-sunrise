import { buildIcon } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import type { Story } from "../story/index.ts";
import { el, type Component } from "./dom.ts";
import { phoneView } from "./view.ts";
import "./PhonePanel.css";

/** A small icon, drawn from the kit. */
const icon = (parent: HTMLElement, id: "battery") => {
    const canvas = el("canvas", "phone-panel__icon", parent);
    const raster = buildIcon(id);
    canvas.width = raster.width;
    canvas.height = raster.height;
    const ctx = canvas.getContext("2d");
    if (ctx) drawRaster(ctx, raster, 0, 0);
    return canvas;
};

/**
 * Nour's phone, top right, once Mazen has given it back: the real time, the battery. Her coins are in the row of money above it, top right (`WalletRow`). It is the only place exact
 * numbers appear (the world shows the hour by its light). When the phone is flat the time and coins go quiet until it is charged.
 */
export function PhonePanel(parent: HTMLElement): Component {
    const root = el("div", "phone-panel", parent);
    root.hidden = true;
    root.setAttribute("role", "status");
    const date = el("span", "phone-panel__date", root);
    const time = el("span", "phone-panel__time", root);
    const battery = el("span", "phone-panel__row", root);
    icon(battery, "battery");
    const charge = el("span", "phone-panel__charge", battery);
    let shown = "";
    let current: Story | undefined;
    root.addEventListener("click", () => current?.toggleContacts());
    return {
        root,
        update(story) {
            current = story;
            const view = phoneView(story);
            root.hidden = !view.visible;
            if (view.summary === shown) return;
            shown = view.summary;
            root.setAttribute("aria-label", view.summary);
            date.textContent = view.date;
            time.textContent = view.time;
            charge.textContent = `${view.battery}%`;
            root.classList.toggle("phone-panel--flat", view.flat);
        }
    };
}
