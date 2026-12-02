/**
 * The look of everything that is not pixel art: the font and the colours of the page, the words and the boxes over the game. Change them
 * here, in one place, and every component follows, because each one reads these as CSS variables (`applyTheme`) and has no colour of its own.
 */
export interface Theme {
    /** The one typeface of the game's words: Macondo (Google Fonts, SIL OFL), served from this repository by `@fontsource/macondo`. The fallbacks cover any character it lacks. */
    readonly font: string;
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
    /** The pencil-and-ink line drawn round the paper by hand. */
    readonly sketch: string;
    readonly ink: string;
    /** The name of a speaker and the marker at a choice, on paper. A warm brown that still reads on cream. */
    readonly inkAccent: string;
    /** The dark panels over the picture (the quest line, the parts tracker) and the type on them. */
    readonly panel: string;
    readonly panelInk: string;
    readonly panelAccent: string;
    /** The outline of an empty slot on a panel. */
    readonly panelFaint: string;
    /** The soft shadow under a box. */
    readonly shadow: string;
}

export const theme: Theme = {
    font: '"Macondo", Georgia, "Times New Roman", serif',
    page: "#2b2118",
    pageInk: "#e9dcc0",
    frame: "#5b4632",
    paper: "#f6ecd2",
    paperEdge: "#b79b6a",
    paperLight: "#fffaf0",
    sketch: "#4a3320",
    ink: "#3b2a1a",
    inkAccent: "#8a4f12",
    panel: "#2b2118",
    panelInk: "#f6ecd2",
    panelAccent: "#e8c557",
    panelFaint: "#9a8467",
    shadow: "rgb(43 33 24 / 0.35)"
};

/** The CSS custom properties that carry a theme, by name. Components use `var(--ink)` and the like, never a colour. */
export function themeVariables(t: Theme = theme): Readonly<Record<string, string>> {
    return {
        "--font": t.font,
        "--page": t.page,
        "--page-ink": t.pageInk,
        "--frame": t.frame,
        "--paper": t.paper,
        "--paper-edge": t.paperEdge,
        "--paper-light": t.paperLight,
        "--sketch": t.sketch,
        "--ink": t.ink,
        "--ink-accent": t.inkAccent,
        "--panel": t.panel,
        "--panel-ink": t.panelInk,
        "--panel-accent": t.panelAccent,
        "--panel-faint": t.panelFaint,
        "--shadow": t.shadow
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
