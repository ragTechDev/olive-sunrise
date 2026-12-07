// The picture of each thing Nour can have, at three sizes: in her hands (a few overlap), floating over her head as she keeps it (small), and in
// the air between two people. All from the kit's icons and held objects.
import { buildHeldObject, buildIcon, toVariant, trimRaster, type IconId, type Raster } from "@ragtechdev/pixel-sprites";
import { THEME } from "../places/index.ts";

/** The kit icon for each thing. */
const ICON: Readonly<Record<string, IconId>> = {
    cardboard: "cardboard",
    pencil: "pencil",
    bread: "basket",
    "food-bag": "basket",
    "copper-scrap": "copper_wire",
    "tin-scrap": "flat_tin",
    "copper-wire": "copper_wire",
    laptop: "laptop"
};

/** The sizes things are held and carried at (icon pixels), where they are smaller than the icon: the pencil is a small thing. */
const CARRIED: Readonly<Record<string, 8 | 16>> = { pencil: 8, "copper-scrap": 16, "tin-scrap": 16, "copper-wire": 16, laptop: 16 };

const made = new Map<string, Raster>();
const once = (key: string, build: () => Raster): Raster => {
    let r = made.get(key);
    if (!r) {
        r = build();
        made.set(key, r);
    }
    return r;
};

/** A thing in her hand: a held object where the kit has one, else the icon at hand size. */
export const inHand = (id: string): Raster =>
    once(`hand:${id}`, () => {
        if (id === "bread") return buildHeldObject("bread", THEME);
        if (id === "food-bag") return buildHeldObject("sack", THEME);
        if (id === "book" || id === "keyboard") return buildHeldObject(id, THEME);
        // The same picture, at the same size and colours, as when it lay on the ground: it does not change as it is picked up.
        return whole(id);
    });

/** A thing floating over her head as she keeps it: small. */
export const small = (id: string): Raster =>
    once(`small:${id}`, () =>
        id === "book" || id === "keyboard" ? inHand(id) : trimRaster(toVariant(buildIcon(ICON[id] ?? "basket"), { size: 8 }))
    );

/** A thing lying on the ground or in the air: the icon at the size it is carried at (the pencil and the scrap are smaller than the icon). */
export const whole = (id: string): Raster =>
    once(`whole:${id}`, () => {
        if (id === "book" || id === "keyboard") return buildHeldObject(id, THEME);
        const icon = buildIcon(ICON[id] ?? "basket");
        return trimRaster(CARRIED[id] ? toVariant(icon, { size: CARRIED[id] }) : icon);
    });
