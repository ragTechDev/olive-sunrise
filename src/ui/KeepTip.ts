import * as itemsTextEn from "../systems/items/text.ts";
import { el, type Component } from "./dom.ts";
import { keepTipShown } from "./view.ts";
import "./SkipHint.css";
import { words } from "../i18n/index.ts";

const itemsText = words(itemsTextEn);

/** The first time her hands hold something, a small line says how to keep it. It goes once she has kept anything. */
export function KeepTip(parent: HTMLElement): Component {
    const root = el("div", "skip-hint keep-tip", parent);
    root.textContent = itemsText.KEEP_TIP;
    root.setAttribute("role", "status");
    root.style.opacity = "1";
    root.style.bottom = "calc(var(--scale, 4) * 30px)";
    return {
        root,
        update(story) {
            root.hidden = !keepTipShown(story);
        }
    };
}
