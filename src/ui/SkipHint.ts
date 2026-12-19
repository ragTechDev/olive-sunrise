import * as textEn from "./text.ts";
import { el, type Component } from "./dom.ts";
import "./SkipHint.css";
import { words } from "../i18n/index.ts";

const text = words(textEn);

/**
 * A small, faint line at the foot of the picture while the opening plays, saying how to skip it. It is the first words on the page, which also
 * gives the browser something to time the page's first paint by (a canvas is not counted).
 */
export function SkipHint(parent: HTMLElement): Component {
    const root = el("div", "skip-hint", parent);
    root.textContent = text.SKIP;
    return {
        root,
        update(story) {
            root.hidden = story.openingTime === undefined || story.mapOpen;
        }
    };
}
