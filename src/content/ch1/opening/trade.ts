// Words and numbers only: what Nour finds in the rubble and what neighbours give for it (docs/systems/items-trade.md).
import type { Talk } from "../../types.ts";

/**
 * What the rubble gives, by the number of the pile cleared (the first is 1): every pile gives something. The third gives the book alone
 * (the story's find), so it has no scrap with it.
 */
export const SCRAP_DROPS: readonly (string | undefined)[] = [
    "tin-scrap",
    "copper-scrap",
    undefined, // the third pile, in the doorway: the book
    "copper-scrap",
    "tin-scrap",
    undefined // the last heap inside: her laptop
];

/** What an item is called, for the bag's label read aloud. */
export const ITEM_NAMES: Readonly<Record<string, string>> = {
    "copper-scrap": "copper scrap",
    "tin-scrap": "tin scrap",
    bread: "flatbread",
    "copper-wire": "copper wire",
    cardboard: "cardboard",
    pencil: "pencil",
    book: "programming book",
    keyboard: "keyboard",
    laptop: "laptop",
    "food-bag": "family bag"
};

/** What each thing is, shown while she looks at it in her pockets. */
export const ITEM_ABOUT: Readonly<Record<string, string>> = {
    "copper-scrap": "A twist of old copper from the rubble. Mazen buys it for coins, and Maryam trades for it.",
    "tin-scrap": "A flattened tin. Maryam will swap scrap like this for flatbread.",
    bread: "A flatbread, still soft. Eating it fills your olives.",
    "copper-wire": "Copper wire, thin and bright. A part for the computer, and Mazen taught you to read a battery with it.",
    cardboard: "A flat piece of cardboard from an aid box. Huda needs three to copy the map onto.",
    pencil: "Amal's pencil, bent at the nub from the children chewing it. It belongs to her.",
    book: "Your old programming book. Chapter four is underlined twice: build it yourself.",
    keyboard: "A keyboard from Salma, every key still on it. It will fit your laptop.",
    laptop: "Your old laptop. The screen is cracked and the board inside might wake up.",
    "food-bag": "The family's bag from the give-out. Mother will want to see it."
};

/** Stamina a flatbread gives. */
export const BREAD_OLIVES = 4;
/** Scraps (copper or tin) Maryam wants for a flatbread. */
export const MARYAM_PRICE = 2;
/** Digital coins Mazen pays for a piece of copper. */
export const MAZEN_PAYS = 2;

/** Maryam, at her oven, with two pieces of scrap in Nour's bag. */
export const MARYAM_OFFER: Talk[] = [
    {
        speaker: "Maryam",
        text: "Is that scrap? Good. My oven door needs iron and I have no time to look. Two pieces, and I will give you a flatbread hot from the oven.",
        choices: [
            { label: "Swap two pieces of scrap for a flatbread", value: "swap" },
            { label: "Not now", value: "no" }
        ]
    }
];
export const MARYAM_NOT_NOW: Talk[] = [{ speaker: "Maryam", text: "The oven is warm until dusk. Come when you like." }];
/** Maryam hands over the bread: Nour chooses whether to eat it here or take it home. */
export const MARYAM_BREAD: Talk[] = [
    {
        speaker: "Maryam",
        text: "Hot from the oven. Eat it while it is soft, or carry it home to someone who is waiting.",
        choices: [
            { label: "Eat it here", value: "eat" },
            { label: "Keep it for my family", value: "keep" }
        ]
    }
];
export const MARYAM_EAT: Talk[] = [{ speaker: "Maryam", text: "There. You look better already." }];
export const MARYAM_KEEP: Talk[] = [{ speaker: "Maryam", text: "Then wrap it well. A flatbread at home is worth two out here." }];

/** Mazen, with copper in Nour's bag and her phone in her hand. */
export const MAZEN_OFFER: Talk[] = [
    {
        speaker: "Mazen",
        text: "Copper! That I can use. Two coins a piece, paid on the phone.",
        choices: [
            { label: "Sell a piece of copper for 2 coins", value: "sell" },
            { label: "Keep it", value: "no" }
        ]
    }
];
export const MAZEN_NOT_NOW: Talk[] = [{ speaker: "Mazen", text: "It will keep. Copper does." }];
export const MAZEN_PAID: Talk[] = [{ speaker: "Mazen", text: "Done. Look at your phone: two coins, and good copper for my wires." }];
/** He pays only on the phone, so it must be in her hand and charged. */
export const MAZEN_NO_PHONE: Talk[] = [
    {
        speaker: "Mazen",
        text: "Copper! I pay in coins, and coins live on the phone. Bring it, charged and in your hand, and we will trade."
    }
];
