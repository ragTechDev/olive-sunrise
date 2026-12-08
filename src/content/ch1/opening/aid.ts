// Words and numbers only: the shelter's give-out in the afternoon, the family bag carried home, and the supper that ends the opening
// (docs/systems/shelter-aid.md, docs/story/chapters/ch1/quests/Q-food-home.md).
import type { Page, Talk } from "../../types.ts";

/** The give-out opens in the afternoon and stays open until the light turns. Nobody is turned away, and nothing is lost if she misses it. */
export const AID_OPEN = 13;
/** The give-out closes at dusk (the same hour as `DUSK` in `clock.ts`; content cannot import it). */
export const AID_CLOSE = 17.5;
/** Olives a bowl of hot food gives, and the most any meal fills her to: there is never quite enough, so nobody here is ever full (8 of 10). */
export const BOWL_OLIVES = 3;
export const NEVER_FULL = 8;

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
    { speaker: "mother", text: "She brought us supper, little one. That is something from the camp." }
];
export const MOTHER_BREAD: Talk[] = [
    { speaker: "mother", text: "Flatbread, still soft! Someone has been charming Maryam. Put it on the table." }
];

/** Supper, at night: the table filled by many hands. */
export const SUPPER: Talk[] = [
    { speaker: "mother", text: "Sit, all of you. Look at this table." },
    { speaker: "father", text: "Lentils from the shelter, and a daughter who made friends in a day." },
    { speaker: "sister", text: "Is there enough? Is there enough for seconds?" },
    { speaker: "mother", text: "There is enough for tonight. Tomorrow we find tomorrow's." },
    { speaker: "nour", text: "", emote: "love" },
    { speaker: "father", text: "Tomorrow, the whole street. We walk it together, with the map." },
    { speaker: "lina", text: "And I get to see the olive tree?" },
    { speaker: "mother", text: "If it is still there, you will be the first to hear it. Now eat, and then sleep." }
];
/** Supper when she was out all day and a neighbour brought the bag to the tent. */
export const SUPPER_BROUGHT: Talk[] = [
    { speaker: "mother", text: "Dalia's boy brought the family's bag to the tent when he did not see you. Nobody here goes without." },
    { speaker: "nour", text: "", emote: "love" },
    ...SUPPER.slice(0)
];

/** At bedtime, after supper: her mother gives her a little more to eat before she lies down. */
export const BED_MEAL: Talk[] = [
    { speaker: "mother", text: "Come here, habibti. A little more bread before you sleep. A full belly makes a quiet night." }
];
/** Once she has eaten it, and goes to her mattress. */
export const BED_GOODNIGHT: Talk[] = [
    { speaker: "nour", text: "", emote: "love" },
    { speaker: "mother", text: "Now to bed. Tomorrow there is a long street to walk." }
];
