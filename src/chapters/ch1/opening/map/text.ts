// Words only: what people say, what the quest line says, what is printed. Edit freely; the rules that use these are in `rules.ts` beside it.
import type { ByInput, Notice, Talk } from "../../../../content/types.ts";

/** Nour is glad of the map. How to open it is on the quest line, which knows whether the screen is a touch one. */
export const MAP_GOT: Talk[] = [{ speaker: "nour", text: "", emote: "love" }];

/** The card in the middle of the screen when she is given the map: the player is told where it is about to go. */
export const MAP_NOTICE: Notice = {
    title: "You received",
    item: "Map",
    text: "It will be kept in the corner, at the top right.",
    icon: "map"
};

/** What the quest line says once Nour has the map: the map icon is beside the coins either way; on a touch screen it is tapped. */
export const QUEST_MAP: ByInput = {
    touch: "Tap the map beside your coins and choose Fig Lane.",
    keys: "Open the map beside your coins (or press M) and choose Fig Lane."
};
