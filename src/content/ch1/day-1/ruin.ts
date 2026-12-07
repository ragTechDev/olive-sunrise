// Words only: what Nour thinks about Fig Lane, what people say, what the quest line says. Edit freely; the rules that use these live in `src/story/`.
// Nour speaks aloud here only when she is alone: these are her inner thoughts, in a box with her face. With a neighbour she answers in marks.
import type { Book, Talk } from "../../types.ts";

/** She walks into Fig Lane for the first time since she left. */
export const ARRIVE: Talk[] = [
    { speaker: "Nour", text: "", emote: "gloom" },
    { speaker: "Nour", text: "Fig Lane. Four houses still stand, after a fashion. Which one is ours? I should look at each door." }
];

/** The clue each house gives when Nour looks at it, by the house's place in `HOUSES` (hers is told apart, below). */
export const CLUES: Readonly<Record<string, Talk[]>> = {
    green: [
        {
            speaker: "Nour",
            text: "A green door, and the frame of a child's bicycle by the step. The Haddads', I think. Their youngest rode it up and down all summer. Ours was not green."
        }
    ],
    bakery: [
        {
            speaker: "Nour",
            text: "Abu Samir's bakery sign, hanging by one nail. The whole lane smelled of bread here. Ours was further along, by the stump of the old olive tree."
        }
    ],
    yellow: [
        {
            speaker: "Nour",
            text: "Yellow shutters, and a washing line with nothing left on it. Auntie Rima's. Our door was blue, not yellow."
        }
    ]
};

/** The first time she looks at her own house: she knows it, and what has to be done. */
export const FOUND_HOME: Talk[] = [
    {
        speaker: "Nour",
        text: "A blue door, black at the edges but still blue. Mother painted it the year I left for university. And the olive stump at the corner."
    },
    { speaker: "Nour", text: "", emote: "love" },
    {
        speaker: "Nour",
        text: "This is home. The rubble is piled right up to the step. I will have to clear it away, one piece at a time, before I can even reach the door."
    }
];
/** She tries the pile wedged in the doorway while the others still stand about it. */
export const WEDGED: Talk[] = [
    {
        speaker: "Nour",
        text: "The biggest piece is wedged in the doorway, under the rest. If I pull it now, the whole heap comes down. I will clear the sides first."
    }
];
/** She walks in at her own door, alone: the first time. */
export const HOME_ENTER: Talk[] = [
    { speaker: "Nour", text: "", emote: "gloom" },
    {
        speaker: "Nour",
        text: "The roof is gone, and the light comes straight in. The table is still standing. Mother's stove, the sink, the chairs. We ate here, every evening."
    },
    { speaker: "Nour", text: "There are heaps of fallen ceiling about the room. If anything of mine is left, it is under them." }
];
/** Her own house, again. */
export const HOME_AGAIN: Talk[] = [
    {
        speaker: "Nour",
        text: "Home. The door is still blue, and the rubble is heaped against the step. I cannot reach it until I clear a way in."
    }
];
/** Her own house, once the rubble is cleared. */
export const HOME_CLEARED: Talk[] = [{ speaker: "Nour", text: "Home. The step is clear again, and the door is still blue." }];

/** She tries the neighbours' rubble: it is theirs to clear. */
export const NOT_HERS: readonly Talk[][] = [
    [{ speaker: "Nour", text: "That is the neighbours' rubble. It is theirs to clear, when they come back to it." }],
    [{ speaker: "Nour", text: "Not mine to move. Somebody's door is under there." }]
];

/** Nour has no olives left: she sits for a moment and the work waits. */
export const TIRED: Talk[] = [{ speaker: "Nour", text: "", emote: "sleepy" }];

export const KETTLE: Talk[] = [{ speaker: "Nour", text: "", emote: "love" }];

/** A find comes up out of the rubble into her hands: a mark, then a few words in her box about what it is. */
export const FIND: Readonly<Record<string, Talk[]>> = {
    "copper-scrap": [
        { speaker: "Nour", text: "", emote: "exclamation" },
        {
            speaker: "Nour",
            text: "Copper! A twist of old wire from the kitchen wall. Mazen buys it, and Maryam trades for it. It is worth more than it looks."
        }
    ],
    "tin-scrap": [
        { speaker: "Nour", text: "", emote: "exclamation" },
        { speaker: "Nour", text: "A flattened tin, from Mother's shelf by the look of it. Scrap like this can be traded for a flatbread." }
    ]
};

/** The book, open at the page she knows: a second-hand textbook on how to build software that does not fall over, with her pencil in the margins. */
export const BOOK: Book = {
    title: "Designing Resilient Applications",
    chapter: "Chapter One",
    heading: "Reliable, Scalable, Maintainable",
    left: [
        "A system is reliable when it keeps working correctly even when things go wrong. Disks fail, networks drop, and people make mistakes.",
        "A fault is one part misbehaving. A failure is the whole system stopping. A good design cannot prevent every fault, but it can stop faults from becoming failures."
    ],
    right: [
        "A system is scalable when it copes with growth: more users, more data, more work, without a redesign each time.",
        "A system is maintainable when the people who come after you can understand it, mend it and change it with confidence.",
        "Most of the cost of software is not writing it. It is keeping it alive."
    ],
    diagram: { nodes: ["Client", "Server", "Database"], caption: "Figure 1-1. A simple system: each part can fail alone." },
    picture: { caption: "Figure 1-2. The machine on your desk is a system too." },
    leftNote: "Faults, not failures. Remember this.",
    rightNote: "Applied: Sept. Could not go. One day.",
    leftPage: "17",
    rightPage: "18"
};

/** The book comes out from under the rubble and into her hands. */
export const BOOK_FOUND: Talk[] = [
    { speaker: "Nour", text: "", emote: "exclamation" },
    { speaker: "Nour", text: "My book! The cover is warped and the corners are chewed, but the pages are all here, and my pencil too." }
];
/** She sits down with it, and the hours go by. */
export const BOOK_READ: Talk[] = [
    {
        speaker: "Nour",
        text: "I bought this second-hand with my first savings. I read it on the roof, with the whole lane below me, and I was going to be an engineer."
    },
    {
        speaker: "Nour",
        text: "Then the camp came, and there was no machine, and no class, and no chance. I put the plan away with everything else."
    }
];
/** She looks up from the book, a while later. */
export const BOOK_REALISE: Talk[] = [
    { speaker: "Nour", text: "The shadows have moved. I have been sitting here reading, and I have not once thought about the tent." },
    {
        speaker: "Nour",
        text: "It is all still in my head: faults, not failures. The street is being rebuilt. Maybe I can start again too, and write software for real."
    },
    { speaker: "Nour", text: "", emote: "idea" },
    { speaker: "Nour", text: "But I do not have a computer. Not one." }
];
/** Hours the reading takes. */
export const READ_HOURS = 1;

/** Salma walks up and they find each other: two friends who were sent to different tent cities, and the keyboard she offers. */
export const SALMA: Talk[] = [
    { speaker: "Salma", text: "Nour? Nour! Is that really you?" },
    { speaker: "Nour", text: "", emote: "exclamation" },
    {
        speaker: "Salma",
        text: "They put my family in the other tent city, past the water tower, and yours in yours. I asked everyone who passed. Nobody had a word."
    },
    { speaker: "Nour", text: "", emote: "love" },
    {
        speaker: "Salma",
        text: "And look at you, in the lane, with your old book. Your plan! You always said you would be an engineer one day."
    },
    { speaker: "Nour", text: "", emote: "idea" },
    {
        speaker: "Salma",
        text: "I have a keyboard in a box that does nothing for me. Do you want it?",
        choices: [
            { label: "Take it, with thanks.", value: "warm" },
            { label: "Take it, and learn it together.", value: "teach" }
        ]
    }
];

export const SALMA_REPLY: Record<"warm" | "teach", Talk[]> = {
    warm: [{ speaker: "Salma", text: "Here. It is yours." }],
    teach: [{ speaker: "Salma", text: "Together? Deal! You will show me?" }]
};

/** The keyboard is in her hands, and the two swap numbers so they do not lose each other again. */
export const SALMA_NUMBERS: Talk[] = [
    { speaker: "Nour", text: "", emote: "exclamation" },
    { speaker: "Salma", text: "Now give me your number, quickly, before somebody sends one of us to another camp." },
    { speaker: "Nour", text: "", emote: "love" },
    {
        speaker: "Salma",
        text: "There. You are in my phone. Put me in yours, so you can find me.",
        choices: [
            { label: "Open the contact book.", value: "open" },
            { label: "Later.", value: "later" }
        ]
    }
];
/** She says goodbye for now. */
export const SALMA_BYE: Talk[] = [
    { speaker: "Salma", text: "I will catch up with you soon. I need to find something from my old house." },
    { speaker: "Nour", text: "", emote: "love" }
];

/** The keyboard, once Salma has gone: she is alone with it. */
export const KEYBOARD_GOT: Talk[] = [
    { speaker: "Nour", text: "", emote: "exclamation" },
    { speaker: "Nour", text: "A real keyboard, every key still on it. I should keep it safe, so it does not get lost in the dust." },
    { speaker: "Nour", text: "", emote: "idea" },
    {
        speaker: "Nour",
        text: "A keyboard. If I had a board, and a screen, and a battery, I could build a computer myself. But I do not know electronics well enough. I would need someone who does."
    }
];

/** The laptop comes up out of the rubble: she holds it, and says what it is. */
export const LAPTOP_FOUND: Talk[] = [
    { speaker: "Nour", text: "", emote: "exclamation" },
    {
        speaker: "Nour",
        text: "My laptop, under the fallen ceiling. The screen is cracked and half the keys are gone. I press the power button and nothing happens. It will not turn on. But the board inside might still be alive."
    }
];
/** She has no spare keyboard to plug in yet. */
export const LAPTOP_MISSING: Talk[] = [
    { speaker: "Nour", text: "The laptop's own keyboard is damaged. I need another one to plug into it. Salma's would do." }
];
/** She has Salma's keyboard: it does not fit the frame, but it plugs in. */
export const LAPTOP_FIT: Talk[] = [
    {
        speaker: "Nour",
        text: "The laptop's own keyboard is damaged, but Salma's will plug in at the side. It sits beside the laptop, and every key answers."
    },
    { speaker: "Nour", text: "", emote: "love" }
];
/** What she still needs, and that she needs help to get it. */
export const LAPTOP_NEEDS: Talk[] = [
    {
        speaker: "Nour",
        text: "That is the keyboard and the board. For a working computer I will need a screen I can read, a battery that holds a charge, and a case to keep the dust out."
    },
    {
        speaker: "Nour",
        text: "I cannot do the inside alone. I need to ask someone in the camp who knows electronics well, and show them this."
    }
];

/** Mazen, when she shows him the laptop: a mark for her question, and then his look at it. */
export const MAZEN_LAPTOP: Talk[] = [
    { speaker: "Nour", text: "", emote: "question" },
    { speaker: "Mazen", text: "A laptop? Let me see. Hold it up to the light, here, by the panel." },
    { speaker: "Mazen", text: "Hm. The battery is swollen like bread, and a swollen battery is dead for good. That much I can tell you." },
    {
        speaker: "Mazen",
        text: "I keep the sun going, habibti. I do not open boards. For that you want whoever the whole camp brings a dead radio to. You carried one of his batteries today."
    },
    { speaker: "Nour", text: "", emote: "idea" }
];
/** Mazen, when she asks again. */
export const MAZEN_LAPTOP_AGAIN: Talk[] = [
    {
        speaker: "Mazen",
        text: "A new battery, habibti, and then whoever opens up radios for the camp. Bring me any cells you find and I will test them against the panel."
    }
];
/** Mazen, when the laptop is in her pockets. */
export const MAZEN_LAPTOP_POCKET: Talk[] = [
    { speaker: "Mazen", text: "You have something in your pockets for me? Take it out and hold it in your hands, so I can look." }
];
/** Mazen, when she has no laptop with her (it is in the box at home). */
export const MAZEN_LAPTOP_HOME: Talk[] = [
    { speaker: "Mazen", text: "A laptop? Bring it by, and I will tell you what it needs. I can do nothing with it from here." }
];

/** Her thoughts when she is tired, and when her pockets are full or her hands are: all in her own box, when she is alone. */
export const STAMINA_LOW: Talk[] = [
    { speaker: "Nour", text: "", emote: "sleepy" },
    { speaker: "Nour", text: "My arms are getting heavy. A few more piles and I will have to stop and eat something." }
];
export const POCKETS_FULL: Talk[] = [
    { speaker: "Nour", text: "My pockets are full. I will have to leave something at home, in the box in our tent." }
];
export const CANNOT_SLEEP_HOLDING: Talk[] = [
    { speaker: "Nour", text: "I cannot lie down with my arms full. I will put these in the box, where they are safe." }
];
export const CANNOT_SLEEP_BAG: Talk[] = [
    { speaker: "Nour", text: "The family's bag first. Mother will want to see what we have for the table." }
];

/** The box in the family tent: she puts what she holds in it, or takes it out again. */
export const STASH_PUT: Talk[] = [{ speaker: "Nour", text: "There. Safe in the box until I need it." }];
export const STASH_TAKE: Talk[] = [{ speaker: "Nour", text: "Back in my hands." }];
export const STASH_EMPTY: Talk[] = [{ speaker: "Nour", text: "The box is empty. Whatever I am holding can go in it." }];
export const STASH_FULL: Talk[] = [{ speaker: "Nour", text: "The box is full to the lid. I should sort it out another day." }];
/** The family, when she comes to them with her pockets full and her hands full too. */
export const STASH_HINTS: Readonly<Record<string, Talk[]>> = {
    mother: [
        {
            speaker: "Mother",
            text: "Habibti, your pockets are bursting and your hands are full too. Put something in the box by the shelf before you drop it."
        }
    ],
    father: [
        { speaker: "Father", text: "You are carrying half the street. The box by the shelf is for exactly that. Put something away." }
    ],
    lina: [{ speaker: "Lina", text: "You have so much! Put it in the box, then show me." }],
    rana: [{ speaker: "Rana", text: "Your hands are all full. The box is over there. It has a lid." }]
};

/** What the quest line says while Nour looks for her house, and while she clears the rubble about it. */
export const QUEST_FIND = "Find your old house on Fig Lane. Look at each door, or clear the rubble heaped against one.";
export const questClearing = (cleared: number, goal: number): string =>
    `Clear the rubble about your house: ${Math.min(cleared, goal)} of ${goal}.`;

/** What the quest line says once the book and the first part are found. */
export const QUEST_ENTER = "The door is clear. Go in through your front door.";
export const questInside = (cleared: number, goal: number): string =>
    `Look through the house, and clear what has fallen: ${Math.min(cleared, goal)} of ${goal}.`;
export const QUEST_FIT = "Your laptop needs a keyboard: take it out of the box in the tent.";
/** After the keyboard is plugged in: she needs someone who knows electronics, and the player must work out who. */
export const QUEST_EXPERT = "Find someone in the camp who knows electronics well, and show them your laptop.";
/** Once Sami has taken it on. */
export const QUEST_BUILD = "Repair your laptop with Sami: earn coins for a battery, and find a screen and a case.";
/** How to do it. */
export const hintExpert = (touch: boolean, checked: boolean): string => {
    const how = touch
        ? "Hold the laptop (tap the row under the olives) and press A beside them."
        : "Hold the laptop (I) and press Space beside them.";
    return checked
        ? `Think of who the whole camp brings radios to. ${how}`
        : `Who mends things that run on power? Ask around, or try Mazen at the station. ${how}`;
};
/** What a good battery cell from Sami's shelf costs, in coins. */
export const BATTERY_PRICE = 8;
export const HINT_BUILD = `A good battery is ${BATTERY_PRICE} coins at Sami's bench: run errands for the camp and sell scrap to earn them. A screen and a case can be found or traded for.`;
/** Hours that clearing one pile takes: it is hard work and the day goes while she does it. */
export const RUBBLE_HOURS = 0.75;

/** Sami, when she holds her laptop out to him: he looks at it properly, says what is wrong, and the repair begins. */
export const SAMI_LAPTOP: Talk[] = [
    { speaker: "Nour", text: "", emote: "question" },
    { speaker: "Sami", text: "A laptop? Out of that lane? Let me hold it. Gently, gently." },
    {
        speaker: "Sami",
        text: "It will not turn on because the battery is dead, swollen like bread. The board is alive, which I have not seen in years. The screen is cracked at the corner but it will do, and the case has split."
    },
    { speaker: "Nour", text: "", emote: "exclamation" },
    {
        speaker: "Sami",
        text: `A good cell from my shelf is ${BATTERY_PRICE} coins. I am not giving it away; the shelf is how I eat. Earn it: the camp always has errands, and scrap sells.`
    },
    {
        speaker: "Sami",
        text: "I will not mend it for you. You will mend it, and I will tell you what each part does. Bring me the battery, a screen and a case, and we sit down at my bench."
    },
    { speaker: "Nour", text: "", emote: "love" }
];
/** She asks again, once it is started. */
export const SAMI_LAPTOP_AGAIN: Talk[] = [
    { speaker: "Sami", text: "Cells, a screen, a case. Bring me any one of them and we begin. The bench is warm." }
];
/** The laptop is in her pockets. */
export const SAMI_LAPTOP_POCKET: Talk[] = [
    { speaker: "Sami", text: "You have something to show me? Take it in your hands first, so I can see it." }
];
