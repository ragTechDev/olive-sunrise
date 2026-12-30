// Words and numbers only: the shelter's give-out in the afternoon, the family bag carried home, and the supper that ends the opening
// (docs/systems/shelter-aid.md, docs/story/chapters/ch1/quests/Q-food-home.md).
import type { Page, Talk } from "../../content/types.ts";

/** What the quest line says while the give-out is open and the family's bag is not yet in her hands. */
export const HINT_AID = "The shelter is giving out food at the big white tent. Dalia has a bowl and a bag for each family.";
/** What the quest line says while Nour carries the family's bag. */
export const HINT_BAG = "Take the bag home to your mother, in the family tent.";
/** What the quest line says when Mazen has something for her, in the late afternoon. */
export const HINT_MAZEN = "Mazen is waving you over to the solar station.";

/** Dalia, ladling, with the queue behind. */
export const DALIA_SERVE: Talk[] = [
    { speaker: "dalia", text: "{player}! Right on time. There is warm lentil soup today, and the bag is for your family." },
    { speaker: "nour", text: "", emote: "love" },
    { speaker: "dalia", text: "The bowl is yours, here and now. Eat it while it is hot. Everyone eats first, then we count the rest." }
];
export const DALIA_BAG: Talk[] = [
    {
        speaker: "dalia",
        text: "Lentils, flour and a tin of oil. Take it home before the light goes. Your mother will know what to do with it."
    },
    { speaker: "nour", text: "", emote: "idea" }
];
/** Dalia, once Nour has had her share. */
export const DALIA_DONE: Talk[] = [
    { speaker: "dalia", text: "You have had yours. Mind the queue on your way: they are all friends here." }
];
/** The notebook page the give-out opens: how rations are counted. */
export const NOTE_RATIONS: Page = {
    id: "A6",
    text: "Food parcels are planned around a number of calories for each person each day. The bag counts the household, not one pair of hands.",
    source: "https://spherestandards.org/handbook/"
};

/** Her mother, with the bag put down in the tent. */
export const MOTHER_BAG: Talk[] = [
    {
        speaker: "mother",
        text: "Lentils, flour and oil. Dalia's ladle is generous when nobody is counting. Put it by the stove: tonight we eat well."
    },
    { speaker: "lina", text: "Did you bring me something from the house?" },
    { speaker: "nour", text: "", emote: "question" },
    { speaker: "mother", text: "{They} brought us supper, little one. That is something from the camp." }
];
export const MOTHER_BREAD: Talk[] = [
    { speaker: "mother", text: "Flatbread, still soft! Someone has been charming Maryam. Put it on the table." }
];
