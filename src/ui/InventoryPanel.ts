import * as textEn from "./text.ts";
import { buildIcon, buildLeaf, stampRasters, trimRaster, type Raster } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import * as itemsTextEn from "../systems/items/text.ts";
import { el, type Component } from "./dom.ts";
import { thingRaster } from "./thing.ts";
import { panelView, type SlotView } from "./view.ts";
import type { Story } from "../story/index.ts";
import "./InventoryPanel.css";
import { words } from "../i18n/index.ts";

const text = words(textEn);
const itemsText = words(itemsTextEn);

/** A sprig of olive in pixels for the frame's corners: three leaves of the kit's `buildLeaf` and an olive, on one small grid. */
const sprigRaster = (): Raster => {
    const size = 24;
    const leaves = (
        [
            [20, 12, 2.6],
            [60, 13, 2.8],
            [100, 11, 2.4]
        ] as const
    ).map(([angle, length, half]) => ({ raster: buildLeaf({ width: size, height: size, x: 4, y: 20, angle, length, half }), x: 0, y: 0 }));
    return stampRasters(size, size, [...leaves, { raster: trimRaster(buildIcon("olive")), x: 14, y: 6 }]);
};

const paint = (canvas: HTMLCanvasElement, raster: Raster) => {
    canvas.width = raster.width;
    canvas.height = raster.height;
    const ctx = canvas.getContext("2d");
    if (ctx) drawRaster(ctx, raster, 0, 0);
};

/**
 * Her pockets as a pixel-game inventory: a chunky frame with olive sprigs at two corners, five square slots for the pockets (empty frames
 * where nothing is kept, so five is plain to see) and five for her hands. Below, what the
 * keys do, for the keyboard and for the pad. Colours and font come from the theme.
 */
export function InventoryPanel(parent: HTMLElement): Component {
    const root = el("div", "inventory", parent);
    root.hidden = true;
    root.setAttribute("role", "dialog");
    let shown = "";
    let current: Story | undefined;
    // A click or a tap anywhere outside the frame closes it, like B. The bag row opens it again, so a tap on that does not close it first.
    document.addEventListener("pointerdown", (event) => {
        const target = event.target as Node | null;
        if (!current?.panel || (target && (root.contains(target) || (target as Element).closest?.(".bag-row")))) return;
        current.closePanel();
    });
    const row = (box: HTMLElement, label: string, slots: readonly SlotView[]) => {
        const section = el("div", "inventory__row", box);
        el("div", "inventory__label", section).textContent = label;
        const grid = el("div", "inventory__grid", section);
        for (const slot of slots) {
            const cell = el("div", "inventory__slot", grid);
            if (!slot.id) {
                cell.classList.add("inventory__slot--empty");
                cell.setAttribute("aria-label", text.SLOT_EMPTY);
                continue;
            }
            if (slot.cursor) cell.classList.add("inventory__slot--cursor");
            cell.title = slot.name;
            cell.setAttribute("aria-label", slot.name);
            paint(el("canvas", "inventory__icon", cell), trimRaster(thingRaster(slot.id)));
        }
    };
    return {
        root,
        update(story) {
            current = story;
            const view = panelView(story);
            root.hidden = !view.open;
            const key = JSON.stringify(view);
            if (!view.open || key === shown) return;
            shown = key;
            root.replaceChildren();
            const top = el("canvas", "inventory__sprig inventory__sprig--top", root);
            paint(top, sprigRaster());
            const bottom = el("canvas", "inventory__sprig inventory__sprig--bottom", root);
            paint(bottom, sprigRaster());
            el("div", "inventory__title", root).textContent = itemsText.BAG_TITLE;
            row(root, itemsText.ROW_BAG, view.bag);
            row(root, itemsText.ROW_HANDS, view.hands);
            if (view.box.length > 0) row(root, itemsText.ROW_BOX, view.box);
            if (!view.hands.some((s) => s.id) && !view.bag.some((s) => s.id))
                el("div", "inventory__note", root).textContent = itemsText.BAG_EMPTY;
            el("div", "inventory__about", root).textContent = view.about;
            el("div", "inventory__keys", root).textContent = itemsText.BAG_KEYS_KEYBOARD;
            el("div", "inventory__keys", root).textContent = itemsText.BAG_KEYS_PAD;
        }
    };
}
