// The numbers of the player's choice (docs/systems/player-choice.md): the fixed looks she may take, and the limits of a name.
import type { AvatarConfig } from "@ragtechdev/pixel-sprites";

/** The longest name, in letters (code points), for Nour and for the camp. */
export const NAME_MAX = 16;

/** A name: letters of any script (Latin, Arabic), with spaces, apostrophes and hyphens only between them. */
export const NAME_PATTERN = /^[\p{L}\p{M}](?:[\p{L}\p{M} '’-]*[\p{L}\p{M}])?$/u;

/** One option of a part of her look: the kit's own style ids and palette names it sets, nothing else. */
export interface LookOption {
    readonly id: string;
    readonly parts: Readonly<Partial<AvatarConfig>>;
}

/** What a row of the customization screen chooses. */
export type LookRowId = "skin" | "eyes" | "scarf" | "scarfColor" | "clothes" | "top" | "bottom" | "shoes";

/**
 * A row of the customization screen: a part of her look and its fixed options. The first option is the default, today's Nour
 * (`NOUR_LOOK`), so a player who changes nothing sees her exactly as she was. `needs` hides a row's effect unless another row has one of
 * these options (trousers have a colour only when she wears trousers).
 */
export interface LookRow {
    readonly id: LookRowId;
    readonly options: readonly LookOption[];
    readonly needs?: { readonly row: LookRowId; readonly options: readonly string[] };
}

/** A clothes colour from the kit's palette (its `clothesPalettes`): the earthy ones only, no pink or purple. */
const colour = (part: "topColor" | "bottomColor" | "hairAccessoryColor", ids: readonly string[]): LookOption[] =>
    ids.map((id) => ({ id, parts: { [part]: id } as Partial<AvatarConfig> }));

/**
 * Her look, a short list per part, all from parts and palettes `@ragtechdev/pixel-sprites` already has. Modest everyday clothes (long
 * sleeves, a headscarf, trousers under a tunic or a long dress, closed shoes or sandals) in earthy colours; the hair is under the scarf, so
 * it has no row.
 */
export const LOOK_ROWS: readonly LookRow[] = [
    {
        id: "skin",
        options: ["tan", "fair", "light", "medium", "brown", "deep"].map((id) => ({ id, parts: { skinTone: id } as Partial<AvatarConfig> }))
    },
    { id: "eyes", options: ["dark", "brown", "hazel", "green"].map((id) => ({ id, parts: { eyeColor: id } as Partial<AvatarConfig> })) },
    {
        id: "scarf",
        options: [
            { id: "tucked", parts: { headscarfStyle: "tucked" } },
            { id: "throwback", parts: { headscarfStyle: "throwback" } }
        ]
    },
    { id: "scarfColor", options: colour("hairAccessoryColor", ["teal", "green", "grey", "white", "red", "yellow", "blue"]) },
    {
        id: "clothes",
        options: [
            { id: "tunic", parts: { topLength: "tunic", tuck: "untucked", bottomStyle: "pants", bottomLength: "ankle" } },
            {
                id: "dress",
                parts: { topLength: "tunic", tuck: "onePiece", bottomStyle: "skirt", skirtShape: "flowing", bottomLength: "ankle" }
            }
        ]
    },
    { id: "top", options: colour("topColor", ["green", "teal", "grey", "blue", "red", "orange", "yellow", "white"]) },
    {
        id: "bottom",
        options: colour("bottomColor", ["grey", "green", "blue", "white", "red"]),
        needs: { row: "clothes", options: ["tunic"] }
    },
    {
        id: "shoes",
        options: [
            { id: "shoes", parts: { shoeStyle: "shoes" } },
            { id: "sandals", parts: { shoeStyle: "sandals" } },
            { id: "boots", parts: { shoeStyle: "boots" } }
        ]
    }
];
