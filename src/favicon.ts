import { buildIcon, toSvgDataUrl, type Raster } from "@ragtechdev/pixel-sprites";

/**
 * The tab icon: an olive resting on an olive leaf, both library icons (`olive`, `olive_leaf`) laid
 * on one 16 x 16 grid, so it is made of the kit's art and changes with it.
 */
export const faviconRaster = (): Raster => {
    const parts = [
        { raster: buildIcon("olive_leaf"), dx: 0, dy: 6 },
        { raster: buildIcon("olive"), dx: 1, dy: -1 }
    ];
    const size = 16;
    const colors: string[] = [""];
    const px = new Uint8Array(size * size);
    for (const { raster, dx, dy } of parts) {
        for (let y = 0; y < raster.height; y += 1) {
            for (let x = 0; x < raster.width; x += 1) {
                const color = raster.colors[raster.px[y * raster.width + x]];
                const ty = y + dy;
                const tx = x + dx;
                if (!color || ty < 0 || ty >= size || tx < 0 || tx >= size) continue;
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
