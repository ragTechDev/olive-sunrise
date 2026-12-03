import { buildIcon, toSvgDataUrl, type Raster } from "@ragtechdev/pixel-sprites";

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

/** Turns a raster a quarter turn (leaf lying down to leaf standing up), or flips it left to right. */
const stand = (r: Raster): Raster => {
    const px = new Uint8Array(r.px.length);
    for (let y = 0; y < r.height; y += 1) for (let x = 0; x < r.width; x += 1) px[x * r.height + y] = r.px[y * r.width + x];
    return { width: r.height, height: r.width, colors: r.colors, px };
};
const mirror = (r: Raster): Raster => {
    const px = new Uint8Array(r.px.length);
    for (let y = 0; y < r.height; y += 1) for (let x = 0; x < r.width; x += 1) px[y * r.width + (r.width - 1 - x)] = r.px[y * r.width + x];
    return { ...r, px };
};

/**
 * The tab icon: an olive framed by olive leaves (a leaf up each side and one under it), all from the
 * library's icons (`olive`, `olive_leaf`) on one 16 x 16 grid, so it is made of the kit's art and changes with it.
 */
export const faviconRaster = (): Raster => {
    const leaf = trim(buildIcon("olive_leaf"));
    const olive = trim(buildIcon("olive"));
    const side = stand(leaf);
    const size = 16;
    const parts = [
        { raster: leaf, x: Math.floor((size - leaf.width) / 2), y: size - leaf.height },
        { raster: side, x: 0, y: size - side.height - 1 },
        { raster: mirror(side), x: size - side.width, y: size - side.height - 1 },
        { raster: olive, x: Math.floor((size - olive.width) / 2), y: 0 }
    ];
    const colors: string[] = [""];
    const px = new Uint8Array(size * size);
    for (const { raster, x: dx, y: dy } of parts) {
        for (let y = 0; y < raster.height; y += 1) {
            for (let x = 0; x < raster.width; x += 1) {
                const color = raster.colors[raster.px[y * raster.width + x]];
                const tx = x + dx;
                const ty = y + dy;
                if (!color || tx < 0 || tx >= size || ty < 0 || ty >= size) continue;
                let at = colors.indexOf(color);
                if (at < 0) at = colors.push(color) - 1;
                px[ty * size + tx] = at;
            }
        }
    }
    return { width: size, height: size, colors, px };
};

/** Puts the icon in the page's `<head>`. */
export const setFavicon = (): void => {
    const link = document.createElement("link");
    link.rel = "icon";
    link.type = "image/svg+xml";
    link.href = toSvgDataUrl(faviconRaster(), 1);
    document.head.append(link);
};
