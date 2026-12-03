import { boxSprigs, cornerSprigs, leafPath } from "./olives.ts";
import { creases, sketchSides, wobblyRect } from "./sketch.ts";

const NS = "http://www.w3.org/2000/svg";
const FILTERS_ID = "paper-filters";

/**
 * The filters that make paper look like paper, defined once in the page: low, broad noise lit from the corner for the crumples, and fine
 * speckle for the fibres. They are applied to the sheet (`paper__sheet`) and clipped to its shape.
 */
export function mountPaperFilters(parent: HTMLElement = document.body): void {
    if (document.getElementById(FILTERS_ID)) return;
    const svg = document.createElementNS(NS, "svg");
    svg.id = FILTERS_ID;
    svg.setAttribute("width", "0");
    svg.setAttribute("height", "0");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.style.position = "absolute";
    svg.innerHTML = `<defs>
  <filter id="paper-crumple" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.011 0.015" numOctaves="3" seed="4" result="noise" />
    <feDiffuseLighting in="noise" lighting-color="#ffffff" surfaceScale="2.6" result="light">
      <feDistantLight azimuth="235" elevation="58" />
    </feDiffuseLighting>
    <feComponentTransfer in="light" result="soft">
      <feFuncR type="linear" slope="0.5" intercept="0.5" />
      <feFuncG type="linear" slope="0.5" intercept="0.5" />
      <feFuncB type="linear" slope="0.5" intercept="0.5" />
    </feComponentTransfer>
    <feBlend in="SourceGraphic" in2="soft" mode="multiply" result="creased" />
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="9" result="fine" />
    <feColorMatrix in="fine" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.24  0 0 0 0 0.12  0 0 0 0.5 -0.18" result="speck" />
    <feComposite in="speck" in2="creased" operator="over" result="stacked" />
    <feComposite in="stacked" in2="SourceAlpha" operator="in" />
  </filter>
</defs>`;
    parent.append(svg);
}

export interface PaperOptions {
    /** Let the picture show through a little. */
    readonly translucent?: boolean;
    /**
     * Decorate the border with olive sprigs: `true` along the top left and bottom right, `"corners"` a thick cluster in one corner and a
     * thin wisp in the opposite one.
     */
    readonly olives?: boolean | "corners";
}

export interface Paper {
    readonly svg: SVGSVGElement;
    /** Draws the paper for a box this many pixels across, at this zoom. Cheap to call again when the box changes size. */
    fit(width: number, height: number, scale: number): void;
}

let sheets = 0;

const path = (parent: Element, className: string): SVGPathElement => {
    const node = document.createElementNS(NS, "path");
    node.setAttribute("class", className);
    parent.append(node);
    return node;
};

/**
 * A sheet of crumpled paper, drawn behind a box's words: cut a little crooked, creased, speckled with fibres, and outlined twice in pen.
 * The `seed` gives each box its own wobble. It sits in the box's top-left corner and does not take the pointer. Colours come from the
 * theme.
 */
export function createPaper(parent: HTMLElement, seed: number, options: PaperOptions = {}): Paper {
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", options.translucent ? "paper paper--clear" : "paper");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    const clipId = `paper-clip-${(sheets += 1)}`;
    const clip = document.createElementNS(NS, "clipPath");
    clip.id = clipId;
    const clipShape = document.createElementNS(NS, "path");
    clip.append(clipShape);
    svg.append(clip);
    const sheet = path(svg, "paper__sheet");
    sheet.setAttribute("filter", "url(#paper-crumple)");
    const folds = document.createElementNS(NS, "g");
    folds.setAttribute("clip-path", `url(#${clipId})`);
    svg.append(folds);
    const lineA = path(svg, "paper__line");
    const lineB = path(svg, "paper__line paper__line--second");
    const decor = document.createElementNS(NS, "g");
    svg.append(decor);
    parent.prepend(svg);

    let foldPaths: SVGPathElement[] = [];
    return {
        svg,
        fit(width, height, scale) {
            if (width <= 0 || height <= 0) return;
            svg.setAttribute("width", String(width));
            svg.setAttribute("height", String(height));
            svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
            const amp = scale * 0.5;
            const step = scale * 7;
            const shape = wobblyRect(width, height, seed, amp, step);
            sheet.setAttribute("d", shape);
            clipShape.setAttribute("d", shape);
            lineA.setAttribute("d", sketchSides(width, height, seed + 1, amp * 0.8, step, scale * 1.4));
            lineB.setAttribute("d", sketchSides(width, height, seed + 2, amp * 1.1, step * 1.2, scale * 1.9));
            decor.replaceChildren();
            if (options.olives) drawOlives(decor, width, height, scale, seed + 4, options.olives === "corners");
            for (const old of foldPaths) old.remove();
            const count = Math.max(2, Math.min(6, Math.round((width * height) / (scale * scale * 1400))));
            foldPaths = creases(width, height, seed + 3, count).flatMap((d) => {
                const dark = path(folds, "paper__crease");
                const light = path(folds, "paper__crease paper__crease--light");
                dark.setAttribute("d", d);
                light.setAttribute("d", d);
                light.setAttribute("transform", `translate(${scale * 0.5} ${scale * 0.5})`);
                return [dark, light];
            });
        }
    };
}

const shape = (parent: Element, tag: string, className: string, attrs: Record<string, string>): void => {
    const node = document.createElementNS(NS, tag);
    node.setAttribute("class", className);
    for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
    parent.append(node);
};

/** Puts the olive sprigs on the border: twigs and stems first, then leaves, then the olives on top. */
function drawOlives(parent: Element, width: number, height: number, scale: number, seed: number, corners: boolean): void {
    const sprigs = (corners ? cornerSprigs : boxSprigs)(width, height, scale, seed);
    for (const s of sprigs) {
        shape(parent, "path", "paper__twig", { d: s.twig });
        for (const d of s.stems) shape(parent, "path", "paper__twig", { d });
    }
    for (const s of sprigs) {
        for (const leaf of s.leaves) {
            shape(parent, "path", leaf.light ? "paper__leaf paper__leaf--light" : "paper__leaf", {
                d: leafPath(leaf.length, leaf.width),
                transform: `translate(${leaf.x} ${leaf.y}) rotate(${leaf.angle})`
            });
        }
    }
    for (const s of sprigs) {
        for (const o of s.olives) {
            const at = `translate(${o.x} ${o.y}) rotate(${o.angle})`;
            shape(parent, "ellipse", "paper__olive", { rx: String(o.rx), ry: String(o.ry), transform: at });
            shape(parent, "ellipse", "paper__shine", {
                cx: String(-o.rx * 0.35),
                cy: String(-o.ry * 0.4),
                rx: String(o.rx * 0.22),
                ry: String(o.ry * 0.3),
                transform: at
            });
        }
    }
}

/** Keeps a paper the size of the element it sits in, at the page's current zoom. Returns a function that stops it. */
export function fitPaper(paper: Paper, box: HTMLElement): () => void {
    const refit = () => {
        const scale = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--scale")) || 4;
        paper.fit(box.offsetWidth, box.offsetHeight, scale);
    };
    const observer = new ResizeObserver(refit);
    observer.observe(box);
    refit();
    return () => observer.disconnect();
}
