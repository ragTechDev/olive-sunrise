import { buildIcon } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { el, type Component } from "./dom.ts";
import { phoneView, purseView } from "./view.ts";
import "./WalletRow.css";

/**
 * Nour's money, top right, in line with the olives and with no panel behind it: the paper notes in her pocket (they need no phone) and, while
 * the phone is in her hand, her digital coins. Both are the same size as the olives.
 */
export function WalletRow(parent: HTMLElement): Component {
    const root = el("div", "wallet-row", parent);
    root.hidden = true;
    root.setAttribute("role", "status");
    const cash = el("span", "wallet-row__item", root);
    const note = el("canvas", "wallet-row__icon", cash);
    const raster = buildIcon("money");
    note.width = raster.width;
    note.height = raster.height;
    const ctx = note.getContext("2d");
    if (ctx) drawRaster(ctx, raster, 0, 0);
    const notes = el("span", "wallet-row__count", cash);
    // A coin has no icon in the kit yet, so it is a round olive-gold disc made in CSS from the theme.
    const digital = el("span", "wallet-row__item", root);
    el("span", "wallet-row__coin", digital);
    const coins = el("span", "wallet-row__count", digital);
    let shown = "";
    return {
        root,
        update(story) {
            const purse = purseView(story);
            const phone = phoneView(story);
            const key = `${purse.visible}|${purse.cash}|${phone.visible}|${phone.coins}`;
            if (key === shown) return;
            shown = key;
            root.hidden = !purse.visible && !phone.visible;
            cash.hidden = !purse.visible;
            digital.hidden = !phone.visible;
            notes.textContent = String(purse.cash);
            coins.textContent = phone.coins === undefined ? "-" : String(phone.coins);
            root.setAttribute(
                "aria-label",
                `${purse.visible ? purse.summary : ""} ${phone.visible ? `${phone.coins ?? 0} coins.` : ""}`.trim()
            );
        }
    };
}
