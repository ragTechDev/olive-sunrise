import { buildIcon, buildLeaf, stampRasters, toSvgDataUrl, trimRaster, type Raster } from "@ragtechdev/pixel-sprites";

const SIZE = 16;

/**
 * The tab icon: an olive (the library's `olive` icon) with three olive leaves (the kit's `buildLeaf`) fanning out from behind its upper
 * left shoulder, all on one 16 x 16 grid.
 */
export const faviconRaster = (): Raster => {
    const shoulder = { x: 9, y: 7 };
    const leaves = (
        [
            [200, 9, 2.4],
            [160, 10, 2.6],
            [120, 9, 2.4]
        ] as const
    ).map(([angle, length, half]) => ({
        raster: buildLeaf({ width: SIZE, height: SIZE, x: shoulder.x, y: shoulder.y, angle, length, half }),
        x: 0,
        y: 0
    }));
    return stampRasters(SIZE, SIZE, [...leaves, { raster: trimRaster(buildIcon("olive")), x: 7, y: 3 }]);
};

/** Puts the icon in the page's `<head>`. */
export const setFavicon = (): void => {
    const link = document.createElement("link");
    link.rel = "icon";
    link.type = "image/svg+xml";
    link.href = toSvgDataUrl(faviconRaster(), 1);
    document.head.append(link);
};
