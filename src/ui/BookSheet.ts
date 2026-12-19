import * as textEn from "./text.ts";
import { byInput } from "../story/tokens.ts";
import * as ruinTextEn from "../chapters/ch1/opening/ruin/text.ts";
import { isTouch } from "../touch.ts";
import { trimRaster } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { el, type Component } from "./dom.ts";
import { thingRaster } from "./thing.ts";
import "./BookSheet.css";
import { words } from "../i18n/index.ts";

const text = words(textEn);
const ruinText = words(ruinTextEn);

/**
 * Her old programming book, opened over the picture when she finds it, like the newspaper in the opening: two facing pages inside a worn
 * cover, a chapter heading, a list of parts and her pencil note in the margin. Clicking it (or A or B) shuts it and she reads on.
 */
const SVG = "http://www.w3.org/2000/svg";
const svg = <K extends keyof SVGElementTagNameMap>(
    tag: K,
    attrs: Record<string, string | number>,
    parent?: Element
): SVGElementTagNameMap[K] => {
    const node = document.createElementNS(SVG, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    parent?.append(node);
    return node;
};

/** The boxes-and-arrows diagram: a row of boxes, an arrow from each to the next, drawn in the pen's ink. */
const diagramFigure = (parent: HTMLElement): void => {
    const figure = el("figure", "book-sheet__figure", parent);
    const nodes = ruinText.BOOK.diagram.nodes;
    const box = 34;
    const gap = 14;
    const width = nodes.length * box + (nodes.length - 1) * gap;
    const drawing = svg("svg", { viewBox: `0 0 ${width} 22`, class: "book-sheet__svg", role: "img" }, figure);
    drawing.setAttribute("aria-label", ruinText.BOOK.diagram.caption);
    nodes.forEach((name, i) => {
        const x = i * (box + gap);
        svg("rect", { x, y: 3, width: box, height: 16, rx: 1.5, class: "book-sheet__box" }, drawing);
        svg("text", { x: x + box / 2, y: 12.6, "text-anchor": "middle", class: "book-sheet__label" }, drawing).textContent = name;
        if (i < nodes.length - 1) {
            const from = x + box;
            svg("path", { d: `M${from + 1} 11 H${from + gap - 2}`, class: "book-sheet__arrow" }, drawing);
            svg("path", { d: `M${from + gap - 4} 9 L${from + gap - 1.5} 11 L${from + gap - 4} 13`, class: "book-sheet__arrow" }, drawing);
        }
    });
    el("figcaption", "book-sheet__caption", figure).textContent = ruinText.BOOK.diagram.caption;
};

/** The picture of a computer: the kit's laptop, in its own pixels. */
const pictureFigure = (parent: HTMLElement): void => {
    const figure = el("figure", "book-sheet__figure", parent);
    const raster = trimRaster(thingRaster("laptop"));
    const canvas = el("canvas", "book-sheet__picture", figure);
    canvas.width = raster.width;
    canvas.height = raster.height;
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", ruinText.BOOK.picture.caption);
    const ctx = canvas.getContext("2d");
    if (ctx) drawRaster(ctx, raster, 0, 0);
    el("figcaption", "book-sheet__caption", figure).textContent = ruinText.BOOK.picture.caption;
};

export function BookSheet(parent: HTMLElement): Component {
    const root = el("aside", "book-sheet", parent);
    root.hidden = true;
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", `${ruinText.BOOK.title}: ${ruinText.BOOK.chapter}, ${ruinText.BOOK.heading}`);
    const cover = el("div", "book-sheet__cover", root);
    const left = el("div", "book-sheet__page book-sheet__page--left", cover);
    el("p", "book-sheet__chapter", left).textContent = ruinText.BOOK.chapter;
    el("h2", "book-sheet__heading", left).textContent = ruinText.BOOK.heading;
    for (const text of ruinText.BOOK.left) el("p", "book-sheet__text", left).textContent = text;
    diagramFigure(left);
    el("p", "book-sheet__margin", left).textContent = ruinText.BOOK.leftNote;
    el("span", "book-sheet__number", left).textContent = ruinText.BOOK.leftPage;
    el("span", "book-sheet__spine", cover);
    const right = el("div", "book-sheet__page book-sheet__page--right", cover);
    for (const text of ruinText.BOOK.right) el("p", "book-sheet__text", right).textContent = text;
    pictureFigure(right);
    el("p", "book-sheet__margin", right).textContent = ruinText.BOOK.rightNote;
    el("span", "book-sheet__number", right).textContent = ruinText.BOOK.rightPage;
    const hint = el("p", "book-sheet__hint", root);
    let story: import("../story/index.ts").Story | undefined;
    root.addEventListener("click", () => story?.closeBook());
    return {
        root,
        update(next) {
            story = next;
            root.hidden = !next.bookOpen;
            hint.textContent = byInput(text.BOOK_CLOSE, isTouch());
        }
    };
}
