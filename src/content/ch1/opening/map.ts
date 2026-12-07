// Words only: what people say, what the quest line says, what is printed. Edit freely; the rules that use these live in `src/story/`.
import type { Talk } from "../../types.ts";

/** Nour is glad of the map. How to open it is on the quest line, which knows whether the screen is a touch one. */
export const MAP_GOT: Talk[] = [{ speaker: "Nour", text: "", emote: "love" }];

/** What the quest line says once Nour has the map: on a touch screen the map is a button on the controls. */
export const questMap = (touch: boolean): string =>
    touch ? "Tap the map button on the controls and choose Fig Lane." : "Open the map in the corner (or press M) and choose Fig Lane.";
