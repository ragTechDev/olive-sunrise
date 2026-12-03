// Words only: what people say, what the quest line says, what is printed. Edit freely; the rules that use these live in `src/story/`.
import type { Line } from "@ragtechdev/pixel-engine";
import type { Pick } from "../../../src/story/types.ts";

/** What Nour says on getting the map: on a touch screen the map is the Start button on the pad, otherwise the icon in the corner. */
export const mapGot = (touch: boolean): Line<Pick>[] => [
    {
        speaker: "Nour",
        text: touch
            ? "Thank you, Huda. I will keep it close. Press the Start button on the controls whenever you want it."
            : "Thank you, Huda. I will keep it close. The map is in the corner of the screen: click it, or press M."
    }
];

/** What the quest line says once Nour has the map: on a touch screen the map is the Start button on the pad. */
export const questMap = (touch: boolean): string =>
    touch
        ? "Press the Start button on the controls and choose your old house."
        : "Open the map in the corner (or press M) and choose your old house.";
