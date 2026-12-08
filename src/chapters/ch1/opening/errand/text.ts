// Words only: what people say, what the quest line says, what is printed. Edit freely; the rules that use these are in `rules.ts` beside it.
import type { Line } from "@ragtechdev/pixel-engine";
import type { Pick, Talk } from "../../../../content/types.ts";

/** Huda has the map, but her arms are full: she asks for one small favour first. */
export const HUDA_ASK: Talk[] = [
    { speaker: "huda", text: "{player}! You look like someone with an errand." },
    { speaker: "nour", text: "", emote: "question" },
    {
        speaker: "huda",
        text: "The committee's map of the safe paths? I do have it, folded in my sleeve. But look at me, blankets up to my chin. Could you take this kettle to Yousef first? He has been sitting out there since dawn with no tea."
    },
    { speaker: "nour", text: "", emote: "exclamation" },
    {
        speaker: "huda",
        text: "And listen to Yousef while you are there. In this camp you are known by the small things you did and who saw you do them. He will tell you who else could use a hand."
    }
];

/** Huda, while Nour is still carrying the kettle. */
export const HUDA_WAIT: Line<Pick>[] = [
    { speaker: "huda", text: "Yousef is out in Tent City, sitting by his tent. He will be glad of it." }
];

/** Nour hands the kettle to Yousef. He tells her whose trust counts, and sends her on to Sami. */
export const YOUSEF_KETTLE: Talk[] = [
    { speaker: "nour", text: "", emote: "love" },
    { speaker: "yousef", text: "A kettle! An old man could cry. Tell her I owe her a cup, and that she is a wonder." },
    { speaker: "nour", text: "", emote: "question" },
    {
        speaker: "yousef",
        text: "Huda sent you to me for more than tea, I think. She does that: one small thing, then she watches where it leads. So, who needs a hand? Sami does. His radio has been dead since Tuesday, and he sits holding it like a sleeping child."
    },
    {
        speaker: "yousef",
        text: "He will not ask. He minds the water line, away on the east side of the camp, and cannot leave it, and the battery needs Mazen's panels, a long walk south from there. Go and see him, and let Huda hear about it from the camp, not from you."
    },
    { speaker: "nour", text: "", emote: "idea" }
];

/** Huda, while Nour still has favours to do for the camp. */
export const HUDA_MORE: Line<Pick>[] = [
    { speaker: "huda", text: "Yousef has his tea, I hear. Now see Sami, then come back. A map is only as safe as the hands it is in." }
];

/** Huda, once the errand is over: the map is already Nour's. */
export const HUDA_AFTER: Line<Pick>[] = [{ speaker: "huda", text: "Go on, the map will show you the way." }];

/** What the quest line says at each step of the errand for the map. */
export const QUEST_ASK = "Ask around Tent City: which neighbour has the committee's map of the safe paths?";
export const QUEST_KETTLE = "Take Huda's kettle to Yousef, out in Tent City.";
export const QUEST_SAMI = "Yousef says Sami needs a hand. Find him at the water line, on the east side of Tent City.";
export const QUEST_BATTERY = "Take Sami's battery to Mazen at the solar station, south by the teal tent.";
export const QUEST_RETURN = "Go back to Huda in the blue tent for the map.";
