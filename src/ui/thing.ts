// The picture of each thing Nour can carry, for the panels: the kit's icon, or its held object where it has no icon (the book and the keyboard).
import { buildHeldObject, buildIcon, scaleRaster, trimRaster, type IconId, type Raster } from "@ragtechdev/pixel-sprites";

const ICON: Readonly<Record<string, IconId>> = {
    "copper-scrap": "copper_wire",
    "tin-scrap": "flat_tin",
    bread: "basket",
    "food-bag": "basket",
    "copper-wire": "copper_wire",
    cardboard: "cardboard",
    pencil: "pencil",
    laptop: "laptop"
};

/** The book and the keyboard are drawn small, to be held; in a panel they are doubled so they sit with the icons, not under them. */
export const thingRaster = (id: string): Raster =>
    id === "book" || id === "keyboard" ? scaleRaster(trimRaster(buildHeldObject(id, "ash")), 2) : buildIcon(ICON[id] ?? "basket");
