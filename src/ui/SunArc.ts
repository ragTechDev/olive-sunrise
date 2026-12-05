import { el, type Component } from "./dom.ts";
import { createPaper, fitPaper } from "./paper.ts";
import "./paper.css";
import "./SunArc.css";
import { sunView } from "./view.ts";

const SVG = "http://www.w3.org/2000/svg";
const svg = <K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string>, parent: Element): SVGElementTagNameMap[K] => {
    const node = document.createElementNS(SVG, tag);
    for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
    parent.append(node);
    return node;
};

/** Half-width and height of the arc in its own units: the sun climbs along it from the left, over the top, and sets on the right. */
const W = 40;
const H = 18;

/**
 * Time passing, as a sun on a small arc at the top right of the picture: it rises in the morning, is highest at midday and sets in the
 * evening, where it stays. No numbers and no deadline: it only shows how far the day has gone.
 */
export function SunArc(parent: HTMLElement): Component {
    const root = el("div", "sun-arc", parent);
    root.setAttribute("role", "img");
    fitPaper(createPaper(root, 83, { translucent: true, olives: "corners" }), root);
    const picture = svg("svg", { class: "sun-arc__picture", viewBox: `-4 -4 ${W * 2 + 8} ${H + 12}`, "aria-hidden": "true" }, root);
    svg("path", { class: "sun-arc__path", d: `M0 ${H} Q${W} ${-H} ${W * 2} ${H}`, fill: "none" }, picture);
    const sun = svg("circle", { class: "sun-arc__sun", r: "4" }, picture);
    const label = el("span", "sun-arc__label", root);
    return {
        root,
        update(story) {
            const view = sunView(story);
            root.hidden = !view.visible;
            // A point along the arc's curve (a quadratic Bezier from one end, over the top, to the other).
            const t = view.along;
            const x = 2 * W * t;
            const y = (1 - t) * (1 - t) * H + 2 * (1 - t) * t * -H + t * t * H;
            sun.setAttribute("cx", String(x));
            sun.setAttribute("cy", String(y));
            label.textContent = view.label;
            root.setAttribute("aria-label", view.label);
        }
    };
}
