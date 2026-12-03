// Words only: what people say, what the quest line says, what is printed. Edit freely; the rules that use these live in `src/story/`.
import type { Line } from "@ragtechdev/pixel-engine";
import type { Pick } from "../../../src/story/types.ts";

/** Huda has the map, but her arms are full: she asks for one small favour first. */
export const HUDA_ASK: Line<Pick>[] = [
    { speaker: "Huda", text: "Nour! You look like someone with an errand." },
    {
        speaker: "Nour",
        text: "Good morning, Huda. Mother is sending me to our old house. They say you have the committee's map of the safe paths?"
    },
    {
        speaker: "Huda",
        text: "I do, folded in my sleeve. But look at me, blankets up to my chin. Could you take this kettle to Yousef first? He has been sitting out there since dawn with no tea."
    },
    { speaker: "Nour", text: "Of course. I will be quick." },
    { speaker: "Huda", text: "Then come back, and the map is yours." }
];

/** Huda, while Nour is still carrying the kettle. */
export const HUDA_WAIT: Line<Pick>[] = [
    { speaker: "Huda", text: "Yousef is out in the camp, sitting by his tent. He will be glad of it." }
];

/** Nour hands the kettle to Yousef. */
export const YOUSEF_KETTLE: Line<Pick>[] = [
    { speaker: "Nour", text: "Good morning, Yousef. Huda sent this, with her love." },
    { speaker: "Yousef", text: "A kettle! An old man could cry. Tell her I owe her a cup, and that she is a wonder." },
    { speaker: "Nour", text: "I will tell her." }
];

/** Huda, once the kettle has been delivered: the map. */
export const HUDA_MAP: Line<Pick>[] = [
    {
        speaker: "Huda",
        text: "Did he smile? He did not, he never does. Good. Here: folded in my sleeve since the committee drew the safe paths."
    },
    { speaker: "Huda", text: "Take it. Bring it back one day with something growing on it." }
];

/** Huda, once the errand is over: the map is already Nour's. */
export const HUDA_AFTER: Line<Pick>[] = [{ speaker: "Huda", text: "Go on, the map will show you the way." }];

/** What the quest line says at each step of the errand for the map. */
export const QUEST_ASK = "Ask around the camp: which neighbour has the committee's map of the safe paths?";
export const QUEST_KETTLE = "Take Huda's kettle to Yousef, out in the camp.";
export const QUEST_RETURN = "Go back to Huda in the blue tent for the map.";
