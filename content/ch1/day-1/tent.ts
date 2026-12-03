// Words only: what people say, what the quest line says, what is printed. Edit freely; the rules that use these live in `src/story/`.
import type { Line } from "@ragtechdev/pixel-engine";
import type { Pamphlet, Pick } from "../../../src/story/types.ts";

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
export const TENT_TAKE: Line<Pick>[] = [
    { speaker: "Mother", text: "Here. Mind the corners. It is precious." },
    { speaker: "Nour", text: "Thank you, Mother. Let me read it to you." }
];

/** After the pamphlet is read. */
export const TENT_AFTER: Line<Pick>[] = [
    { speaker: "Nour", text: '"Bring a scarf, a kettle and a neighbour." That is us, all of us. We are ready.' },
    { speaker: "Mother", text: "Friendly words, and true ones. Now we rebuild!" },
    { speaker: "Father", text: "Our street, our house. It is safe to go back, Nour!" },
    { speaker: "Lina", text: "Bring me something from the house! Anything at all!" },
    { speaker: "Rana", text: "Can I come too?" },
    { speaker: "Mother", text: "Not yet, little one. The paths are only just marked, so one of us walks them first." },
    { speaker: "Mother", text: "Nour, go to the old house. See what is standing, and come back and tell us. Then we will all come." },
    {
        speaker: "Nour",
        text: "Everything in the camp has moved since I last walked it. I will need the committee's map, the one with the safe paths."
    },
    { speaker: "Mother", text: "They gave one to a neighbour to keep for everyone. Ask around, someone will know who." },
    { speaker: "Nour", text: "Then I will ask around. I will be back soon, I promise." }
];
