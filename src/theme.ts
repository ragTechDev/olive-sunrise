/**
 * The look of everything that is not pixel art: the font and the colours of the page, the words and the boxes over the game. Change them
 * here, in one place, and every component follows, because each one reads these as CSS variables (`applyTheme`) and has no colour of its
 * own.
 */
export interface Theme {
    /**
     * The one typeface of the game's words: Macondo (Google Fonts, SIL OFL), served from this repository by `@fontsource/macondo`. The
     * fallbacks cover any character it lacks.
     */
    readonly font: string;
    /**
     * The typeface of the labels written on the map, on paper ribbons: VT323 (Google Fonts, SIL OFL), a monospace pixel font served from
     * this repository by `@fontsource/vt323`, so a name is as many pixels wide as its letters and sits on the ribbon without a gap.
     */
    readonly fontLabel: string;
    /** The dev tools (the debug panel): a neutral monospace, the system's own (nothing to download). */
    readonly fontMono: string;
    /** The phone's screens: the system's own sans, the face a smartphone uses (nothing to download). */
    readonly fontPhone: string;
    /** The page behind the game, and the type on it. */
    readonly page: string;
    readonly pageInk: string;
    /** The frame round the canvas. */
    readonly frame: string;
    /** Paper: the dialogue box and the notebook page. A cream, with a darker edge, and a dark brown ink. */
    readonly paper: string;
    readonly paperEdge: string;
    /** The lit side of a fold in the paper. */
    readonly paperLight: string;
    /** A warm, yellowy paper, for what is to be noticed (the name of an item received). */
    readonly paperWarm: string;
    /** The pencil-and-ink line drawn round the paper by hand. */
    readonly sketch: string;
    /** Olive leaves (two greens) and olives (the fruit and its glint) on the borders of the HUD. */
    readonly leaf: string;
    readonly leafLight: string;
    readonly olive: string;
    readonly oliveShine: string;
    readonly ink: string;
    /** A red felt pen: the safe routes marked on the map, with a cross at each end of a line. */
    readonly redPen: string;
    /** The name of a speaker and the marker at a choice, on paper. A warm brown that still reads on cream. */
    readonly inkAccent: string;
    /** The soft shadow under a box. */
    readonly shadow: string;
    /** The dev tools (the debug panel) have a look of their own, a dark editor-like grey, so nobody takes them for part of the game. */
    readonly devBg: string;
    readonly devBar: string;
    readonly devInk: string;
    readonly devMuted: string;
    readonly devLine: string;
    readonly devAccent: string;
    readonly devBad: string;
}

export const theme: Theme = {
    font: '"Macondo", Georgia, "Times New Roman", serif',
    fontLabel: '"VT323", "Courier New", monospace',
    fontMono: 'ui-monospace, "SF Mono", Menlo, Consolas, "DejaVu Sans Mono", "Liberation Mono", monospace',
    fontPhone: 'system-ui, -apple-system, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    page: "#3f2e20",
    pageInk: "#fffaf0",
    frame: "#5b4632",
    paper: "#f6ecd2",
    paperEdge: "#b79b6a",
    paperLight: "#fffaf0",
    paperWarm: "#f3d98a",
    sketch: "#4a3320",
    leaf: "#5f7030",
    leafLight: "#8a9a48",
    olive: "#454d22",
    oliveShine: "#c9d28a",
    ink: "#3b2a1a",
    redPen: "#c0281c",
    inkAccent: "#8a4f12",
    shadow: "rgb(43 33 24 / 0.35)",
    devBg: "#202124",
    devBar: "#292a2d",
    devInk: "#e8eaed",
    devMuted: "#9aa0a6",
    devLine: "#3c4043",
    devAccent: "#8ab4f8",
    devBad: "#f28b82"
};

/** The CSS custom properties that carry a theme, by name. Components use `var(--ink)` and the like, never a colour. */
export function themeVariables(t: Theme = theme): Readonly<Record<string, string>> {
    return {
        "--font": t.font,
        "--font-label": t.fontLabel,
        "--font-mono": t.fontMono,
        "--font-phone": t.fontPhone,
        "--page": t.page,
        "--page-ink": t.pageInk,
        "--frame": t.frame,
        "--paper": t.paper,
        "--paper-edge": t.paperEdge,
        "--paper-light": t.paperLight,
        "--paper-warm": t.paperWarm,
        "--sketch": t.sketch,
        "--leaf": t.leaf,
        "--leaf-light": t.leafLight,
        "--olive": t.olive,
        "--olive-shine": t.oliveShine,
        "--ink": t.ink,
        "--red-pen": t.redPen,
        "--ink-accent": t.inkAccent,
        "--shadow": t.shadow,
        "--dev-bg": t.devBg,
        "--dev-bar": t.devBar,
        "--dev-ink": t.devInk,
        "--dev-muted": t.devMuted,
        "--dev-line": t.devLine,
        "--dev-accent": t.devAccent,
        "--dev-bad": t.devBad
    };
}

/** Puts a theme on an element (the page's root, normally). Calling it again with another theme restyles everything. */
export function applyTheme(root: { readonly style: { setProperty(name: string, value: string): void } }, t: Theme = theme): void {
    for (const [name, value] of Object.entries(themeVariables(t))) root.style.setProperty(name, value);
}

const channel = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

/** The WCAG contrast ratio of two `#rrggbb` colours, from 1 (none) to 21 (black on white). Text wants 4.5, and 7 is comfortable. */
export function contrast(a: string, b: string): number {
    const light = (hex: string) => {
        const n = Number.parseInt(hex.slice(1), 16);
        return 0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255);
    };
    const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
}
