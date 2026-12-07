// The marks over Nour's head when she answers without words (docs/characters/nour.md): the kit's emote icons at their own size, trimmed, with a
// pale halo so each reads on any ground, hair or shadow, which the small mark built into an avatar did not.
import { buildIcon, outlineRaster, trimRaster, type IconId, type Raster } from "@ragtechdev/pixel-sprites";
import { theme } from "../theme.ts";

const ICON: Readonly<Record<string, IconId>> = {
    question: "question",
    exclamation: "exclamation",
    idea: "idea",
    love: "love",
    sparkle_eyes: "sparkle",
    sleepy: "zzz",
    gloom: "gloom",
    sweatdrop: "sweatdrop"
};

const made = new Map<string, Raster | undefined>();

/** The picture of a mark to set over a head (its bottom-middle on the head's top), or undefined for an emote with no icon. */
export const markOf = (emote: string): Raster | undefined => {
    if (!made.has(emote)) {
        const id = ICON[emote];
        made.set(emote, id ? outlineRaster(trimRaster(buildIcon(id)), theme.paperLight, 1) : undefined);
    }
    return made.get(emote);
};
