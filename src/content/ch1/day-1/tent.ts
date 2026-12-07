// Words only: what people say, what the quest line says, what is printed. Edit freely; the rules that use these live in `src/story/`.
import type { Line } from "@ragtechdev/pixel-engine";
import type { Pamphlet, Pick, Talk } from "../../types.ts";

export const PAMPHLET: Pamphlet = {
    masthead: "The Olive Leaf",
    headline: "Oliveland Is Back to Oliveans!",
    subhead: "Together, we begin to rebuild.",
    paragraphs: [
        "Good news for every family of Oliveland. After friendly talks and many cups of tea, a reconciliation has been made, and we can turn to the work we have all been waiting for: rebuilding our streets, our homes and our orchards.",
        "The work begins this week, one wall and one garden at a time. The committee will mark the safe paths. Please keep to them, and bring a scarf, a kettle and a neighbour. Every pair of hands is welcome."
    ],
    footer: "Tea and news at the committee tent, every evening.",
    caption: "Two lands, one handshake: today the statesmen of both sides began our new chapter."
};

/** What the quest line says while Nour's mother holds out the newspaper. */
export const QUEST_NEWSPAPER = "Mother is holding out the newspaper.";

/** The opening, inside the family tent: first the family, then the father comes in with the pamphlet. */
export const TENT_BEFORE: Line<Pick>[] = [
    { speaker: "Lina", text: "Is it morning already? I was dreaming about the olive tree!" },
    { speaker: "Mother", text: "Shh. Let your sister drink her tea." },
    { speaker: "Rana", text: "Mother, listen! Someone is coming, and he is walking very fast." },
    { speaker: "Mother", text: "That is your father's step outside. And he is hurrying, which is not like him." }
];

/** The father gives the newspaper to the mother, who holds it out for Nour. Nour then walks to her mother by herself and takes it. */
export const TENT_PAMPHLET: Line<Pick>[] = [
    { speaker: "Father", text: "Good news, all of you! The committee has printed it. It is real, it is here, in black and white!" },
    { speaker: "Lina", text: "Read it! Read it out loud!" },
    { speaker: "Rana", text: "Is it about the house? Is it about the house?" },
    { speaker: "Mother", text: "Let me see. ... Oh, my eyes are slow this early. Nour, come and take it. You read it for us." }
];

/** Nour takes the newspaper from her mother; when this is said it opens on screen (`pamphletOpen`). */
export const TENT_TAKE: Talk[] = [
    { speaker: "Mother", text: "Here. Mind the corners. It is precious." },
    { speaker: "Nour", text: "", emote: "love" }
];

/** After the pamphlet is read. */
export const TENT_AFTER: Talk[] = [
    { speaker: "Nour", text: "", emote: "exclamation" },
    { speaker: "Mother", text: "A scarf, a kettle and a neighbour: that is us, all of us. Friendly words, and true ones. Now we rebuild!" },
    { speaker: "Father", text: "Our street, our house. It is safe to go back, Nour!" },
    { speaker: "Lina", text: "Bring me something from the house! Anything at all!" },
    { speaker: "Rana", text: "Can I come too?" },
    { speaker: "Mother", text: "Not yet, little one. The paths are only just marked, so one of us walks them first." },
    { speaker: "Mother", text: "Nour, go to the old house. See what is standing, and come back and tell us. Then we will all come." },
    { speaker: "Nour", text: "", emote: "question" },
    {
        speaker: "Mother",
        text: "They did not leave it in an office, Nour. They left it with a neighbour, and a neighbour only hands it to someone they trust."
    },
    { speaker: "Father", text: "This camp fed us when we had nothing. They need to know who you are, not only whose daughter." },
    {
        speaker: "Mother",
        text: "So ask around. Do what they ask of you. Let them get to know you. When they trust you, the map and the help will follow."
    },
    { speaker: "Nour", text: "", emote: "idea" },
    {
        speaker: "Mother",
        text: "We were lucky at the shelter's table this morning, so there is bread today. Eat this. You walk first, you eat first."
    },
    { speaker: "Nour", text: "", emote: "exclamation" },
    {
        speaker: "Mother",
        text: "They have theirs. Eat. And remember, Nour: food is not always there. Find it when you can, and eat when you can."
    }
];

/** After Nour has eaten the bread her mother passed her: the meter of olives is full, and she sets out. */
export const TENT_FED: Talk[] = [
    { speaker: "Nour", text: "", emote: "sparkle_eyes" },
    {
        speaker: "Mother",
        text: "Ready for anything is a lot. Start with the old house. And if you find something for tonight's table, bring it."
    },
    { speaker: "Mother", text: "Take these too, from the family tin. Paper does not go far these days, but it is still paper." },
    { speaker: "Nour", text: "", emote: "love" }
];
