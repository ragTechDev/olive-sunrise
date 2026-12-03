import { PAMPHLET } from "../story.ts";
import { isTouch } from "../touch.ts";
import { el, type Component } from "./dom.ts";
import { handshakePicture } from "./Handshake.ts";
import { createPaper, fitPaper } from "./paper.ts";
import "./paper.css";
import "./PamphletSheet.css";

/**
 * The committee's pamphlet, opened over the picture when Nour takes it from her mother: a masthead, a headline, a short friendly piece and a line
 * at the foot. The words are `PAMPHLET` in the story. Clicking it (or A or B) puts it down; like the map sheet it acts on the story only to close.
 */
export function PamphletSheet(parent: HTMLElement): Component {
    const root = el("aside", "pamphlet-sheet", parent);
    root.hidden = true;
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", `${PAMPHLET.masthead}: ${PAMPHLET.headline}`);
    fitPaper(createPaper(root, 41), root);
    el("p", "pamphlet-sheet__masthead", root).textContent = PAMPHLET.masthead;
    el("h2", "pamphlet-sheet__headline", root).textContent = PAMPHLET.headline;
    el("p", "pamphlet-sheet__subhead", root).textContent = PAMPHLET.subhead;
    const figure = el("figure", "pamphlet-sheet__figure", root);
    figure.append(handshakePicture());
    el("figcaption", "pamphlet-sheet__caption", figure).textContent = PAMPHLET.caption;
    for (const text of PAMPHLET.paragraphs) el("p", "pamphlet-sheet__text", root).textContent = text;
    el("p", "pamphlet-sheet__footer", root).textContent = PAMPHLET.footer;
    const hint = el("p", "pamphlet-sheet__hint", root);
    let story: import("../story.ts").Story | undefined;
    root.addEventListener("click", () => story?.closePamphlet());
    return {
        root,
        update(next) {
            story = next;
            root.hidden = !next.pamphletOpen;
            hint.textContent = isTouch() ? "Tap or press A to put it down." : "Click, or press A or B, to put it down.";
        }
    };
}
