import { el, type Component } from "./dom.ts";
import { createPaper, fitPaper } from "./paper.ts";
import "./paper.css";
import "./MapSheet.css";

const NS = "http://www.w3.org/2000/svg";
const svg = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string>, parent?: Element): SVGElementTagNameMap[K] => {
    const node = document.createElementNS(NS, tag);
    for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
    parent?.append(node);
    return node;
};

/**
 * The neighbour's map, as a sketch on paper: the old house on the left, the camp on the right. It opens with M (or Enter) once Nour has it. Clicking
 * the house, or pressing A, marks it and sets Nour on her way. This is the one component that acts on the story, and only through `markHouse`.
 */
export function MapSheet(parent: HTMLElement): Component {
    const root = el("aside", "map-sheet", parent);
    root.hidden = true;
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", "Map");
    fitPaper(createPaper(root, 83), root);
    el("p", "map-sheet__title", root).textContent = "The neighbour's map";
    const drawing = svg("svg", { class: "map-sheet__drawing", viewBox: "0 0 200 90", role: "img", "aria-label": "The old house to the west, the camp to the east" }, root);
    // A path between the two, the ruin and the camp's tents, all in pen.
    svg("path", { class: "map-sheet__line", d: "M52 52 C 80 40, 110 66, 142 50", "stroke-dasharray": "4 4" }, drawing);
    svg("path", { class: "map-sheet__line", d: "M138 60 l10 -20 l10 20 z M158 64 l9 -16 l9 16 z M170 40 l8 -14 l8 14 z" }, drawing);
    svg("path", { class: "map-sheet__line", d: "M20 66 v-22 l10 -8 l8 6 l6 -4 v28 z" }, drawing);
    svg("text", { class: "map-sheet__label", x: "130", y: "78" }, drawing).textContent = "The camp";
    const house = svg("g", { class: "map-sheet__house", tabindex: "0", role: "button", "aria-label": "Your old house" }, drawing);
    svg("circle", { class: "map-sheet__ring", cx: "36", cy: "52", r: "9" }, house);
    svg("text", { class: "map-sheet__label", x: "24", y: "26" }, house).textContent = "Your house";
    el("p", "map-sheet__hint", root).textContent = "Click the house, or press A. B closes the map.";
    let story: import("../story.ts").Story | undefined;
    house.addEventListener("click", () => story?.markHouse());
    return {
        root,
        update(next) {
            story = next;
            root.hidden = !next.mapOpen;
        }
    };
}
