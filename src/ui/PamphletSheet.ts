import * as textEn from "./text.ts";
import { byInput } from "../story/tokens.ts";
import * as tentTextEn from "../chapters/ch1/opening/tent/text.ts";
import { isTouch } from "../touch.ts";
import { el, type Component } from "./dom.ts";
import { handshakePicture } from "./Handshake.ts";
import { createPaper, fitPaper } from "./paper.ts";
import "./paper.css";
import "./PamphletSheet.css";
import { words } from "../i18n/index.ts";

const text = words(textEn);
const tentText = words(tentTextEn);

/**
 * The committee's pamphlet, opened over the picture when Nour takes it from her mother: a masthead, a headline, a short friendly piece
 * and a line at the foot. The words are `PAMPHLET` in the story. Clicking it (or A or B) puts it down; like the map sheet it acts on the
 * story only to close.
 */
export function PamphletSheet(parent: HTMLElement): Component {
    const root = el("aside", "pamphlet-sheet", parent);
    root.hidden = true;
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", `${tentText.PAMPHLET.masthead}: ${tentText.PAMPHLET.headline}`);
    fitPaper(createPaper(root, 41), root);
    // The words scroll inside the sheet; the paper stays put behind them.
    const page = el("div", "pamphlet-sheet__scroll", root);
    page.tabIndex = -1;
    el("p", "pamphlet-sheet__masthead", page).textContent = tentText.PAMPHLET.masthead;
    el("h2", "pamphlet-sheet__headline", page).textContent = tentText.PAMPHLET.headline;
    el("p", "pamphlet-sheet__subhead", page).textContent = tentText.PAMPHLET.subhead;
    // The picture sits in the first column of text, like a photograph in a real paper, with the words running round it.
    const figure = el("figure", "pamphlet-sheet__figure", page);
    const picture = handshakePicture();
    picture.style.width = `calc(var(--scale, 4) * ${picture.width}px)`;
    figure.append(picture);
    el("figcaption", "pamphlet-sheet__caption", figure).textContent = tentText.PAMPHLET.caption;
    for (const text of tentText.PAMPHLET.paragraphs) el("p", "pamphlet-sheet__text", page).textContent = text;
    el("p", "pamphlet-sheet__footer", page).textContent = tentText.PAMPHLET.footer;
    const hint = el("p", "pamphlet-sheet__hint", page);
    let story: import("../story/index.ts").Story | undefined;
    // Reading a long page: the arrow keys (or W and S) and Page Up and Page Down scroll it, and so does the wheel; dragging it with the
    // mouse or a finger does too.
    const LINE = 40;
    window.addEventListener("keydown", (event) => {
        if (root.hidden) return;
        const by = {
            ArrowDown: LINE,
            s: LINE,
            S: LINE,
            ArrowUp: -LINE,
            w: -LINE,
            W: -LINE,
            PageDown: page.clientHeight * 0.9,
            PageUp: -page.clientHeight * 0.9
        }[event.key];
        if (by === undefined) return;
        page.scrollBy({ top: by });
        event.preventDefault();
    });
    let drag: { y: number; top: number; moved: boolean } | undefined;
    page.addEventListener("pointerdown", (event) => {
        drag = { y: event.clientY, top: page.scrollTop, moved: false };
    });
    window.addEventListener("pointermove", (event) => {
        if (!drag) return;
        if (Math.abs(event.clientY - drag.y) > 5) drag.moved = true;
        if (drag.moved) page.scrollTop = drag.top - (event.clientY - drag.y);
    });
    window.addEventListener("pointerup", () => {
        setTimeout(() => (drag = undefined), 0);
    });
    // A click puts it down; a drag to read more of it does not.
    root.addEventListener("click", () => {
        if (!drag?.moved) story?.closePamphlet();
    });
    return {
        root,
        update(next) {
            story = next;
            const wasHidden = root.hidden;
            root.hidden = !next.pamphletOpen;
            if (wasHidden && !root.hidden) page.scrollTop = 0;
            hint.textContent = byInput(text.PAMPHLET_CLOSE, isTouch());
        }
    };
}
