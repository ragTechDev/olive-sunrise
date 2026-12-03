import { buildIcon, iconRamps, toSvgDataUrl, type Raster } from "@ragtechdev/pixel-sprites";

/** The painted part of an icon, cropped to its edges. */
const trim = (r: Raster): Raster => {
    let x0 = r.width;
    let y0 = r.height;
    let x1 = -1;
    let y1 = -1;
    for (let y = 0; y < r.height; y += 1) {
        for (let x = 0; x < r.width; x += 1) {
            if (r.px[y * r.width + x] === 0) continue;
            x0 = Math.min(x0, x);
            y0 = Math.min(y0, y);
            x1 = Math.max(x1, x);
            y1 = Math.max(y1, y);
        }
    }
    const width = x1 - x0 + 1;
    const height = y1 - y0 + 1;
    const px = new Uint8Array(width * height);
    for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) px[y * width + x] = r.px[(y + y0) * r.width + x + x0];
    return { width, height, colors: r.colors, px };
};

const SIZE = 16;
const LEAF = iconRamps.olive_leaf;

/**
 * One olive leaf as a long pointed lens that starts at (`x`, `y`) and points `degrees` anticlockwise from the right.
 * It is drawn at the pixel size of the olive, outlined and shaded in the `olive_leaf` icon's colours (turning the
 * leaf icon itself leaves ragged edges), as `[x, y, colour]` pixels.
 */
const leafAt = (x: number, y: number, degrees: number, length: number, half: number): [number, number, string][] => {
    const angle = (degrees * Math.PI) / 180;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const inside = new Set<number>();
    for (let py = 0; py < SIZE; py += 1) {
        for (let px = 0; px < SIZE; px += 1) {
            const dx = px + 0.5 - x;
            const dy = py + 0.5 - y;
            const along = dx * cos - dy * sin;
            const across = Math.abs(dx * sin + dy * cos);
            if (along < 0 || along > length) continue;
            // A lens: widest a third of the way along, pointed at both ends.
            const t = along / length;
            if (across <= half * Math.sin(Math.PI * Math.pow(t, 0.8))) inside.add(py * SIZE + px);
        }
    }
    const out: [number, number, string][] = [];
    for (const at of inside) {
        const px = at % SIZE;
        const py = Math.floor(at / SIZE);
        const edge = [at - 1, at + 1, at - SIZE, at + SIZE].some((n) => !inside.has(n) || n < 0 || n >= SIZE * SIZE);
        // Light on the side facing up, shade below.
        const color = edge ? LEAF.outline : (px + py) % 5 === 0 ? LEAF.highlight : py > y + (px - x) * -Math.tan(angle) ? LEAF.shadow : LEAF.base;
        out.push([px, py, color]);
    }
    return out;
};

/**
 * The tab icon: an olive (the library's `olive` icon) with three olive leaves (drawn in the `olive_leaf` icon's colours)
 * fanning out from behind its upper left shoulder, all on one 16 x 16 grid.
 */
export const faviconRaster = (): Raster => {
    const olive = trim(buildIcon("olive"));
    const colors: string[] = [""];
    const px = new Uint8Array(SIZE * SIZE);
    const put = (x: number, y: number, color: string): void => {
        if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) return;
        let at = colors.indexOf(color);
        if (at < 0) at = colors.push(color) - 1;
        px[y * SIZE + x] = at;
    };
    const shoulder = { x: 9, y: 7 };
    for (const [degrees, length, half] of [[200, 9, 2.4], [160, 10, 2.6], [120, 9, 2.4]] as const) {
        for (const [x, y, color] of leafAt(shoulder.x, shoulder.y, degrees, length, half)) put(x, y, color);
    }
    for (let y = 0; y < olive.height; y += 1) {
        for (let x = 0; x < olive.width; x += 1) {
            const color = olive.colors[olive.px[y * olive.width + x]];
            if (color) put(x + 7, y + 3, color);
        }
    }
    return { width: SIZE, height: SIZE, colors, px };
};

/** Puts the icon in the page's `<head>`. */
export const setFavicon = (): void => {
    const link = document.createElement("link");
    link.rel = "icon";
    link.type = "image/svg+xml";
    link.href = toSvgDataUrl(faviconRaster(), 1);
    document.head.append(link);
};
