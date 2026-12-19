// Words and numbers only: the second copy of the committee's map. Huda cannot give hers away, so Nour finds cardboard in Tent City and a pencil
// at the classroom tent, and the two of them copy the map side by side (docs/story/chapters/ch1/quests/Q-map.md).
import type { Line } from "@ragtechdev/pixel-engine";
import type { ByInput, Counted, Message, Pick, Talk } from "../../../../content/types.ts";

/** Huda, once Nour has done well by the camp: she will show the map, but cannot give it away. */
export const HUDA_COPY: Talk[] = [
    {
        speaker: "huda",
        text: "Did he smile? He did not, he never does. Good. And Sami's radio is on Mazen's shelf, I hear. Yousef has spoken well of you, and Mazen too. That is worth more than any map."
    },
    {
        speaker: "huda",
        text: "So I will show you the committee's map. But I cannot give you mine: it is the only copy they left in this camp, and it stays where it is."
    },
    { speaker: "nour", text: "", emote: "question" },
    {
        speaker: "huda",
        text: "We make you another. You will copy the safe paths while I read them out. I need two or three flat pieces of cardboard to draw on, and a pencil that will not smudge."
    },
    {
        speaker: "huda",
        text: "The flattened boxes left over from the aid deliveries will do: they are lying about Tent City, where the unpacking was done. Pencils are harder: Amal keeps the only ones, at the classroom tent, the long green one on the east side. You will hear the children before you see it."
    },
    { speaker: "nour", text: "", emote: "idea" }
];

/** Huda, while Nour still has things to find. */
export const HUDA_GATHER: Line<Pick>[] = [
    { speaker: "huda", text: "Flat cardboard from about the camp, and a pencil from Amal at the classroom tent. Then we will begin." }
];
/**
 * Huda, looking at what Nour holds out when it is not what she needs: she says what she sees and what is still missing, so the numbers are
 * never a guess. The line is put together from the pieces below: `{seen}` and `{missing}` are lists of them joined by `and`, `{extra}` is
 * `rest` when she holds out anything that is not cardboard or a pencil, and `{tucked}` is said when some of it is still in her pockets.
 */
export const HUDA_SEES: {
    readonly line: Line<Pick>[];
    readonly pieces: Counted;
    readonly noCardboard: Message;
    readonly pencil: Message;
    readonly noPencil: Message;
    readonly more: Message;
    readonly needPencil: Message;
    readonly and: Message;
    readonly rest: Message;
    readonly tucked: ByInput;
} = {
    line: [
        {
            speaker: "huda",
            text: "I see {seen} in your hands. I need {goal} flat pieces and a pencil, so we still need {missing}.{extra}{tucked}"
        }
    ],
    pieces: { one: "{count} piece of cardboard", other: "{count} pieces of cardboard" },
    noCardboard: "no cardboard",
    pencil: "a pencil",
    noPencil: "no pencil",
    more: "{pieces} more",
    needPencil: "a pencil, from Amal at the classroom tent",
    and: "{a} and {b}",
    rest: " The rest I cannot draw on, so keep it for trading.",
    tucked: {
        touch: " Some are still in your pockets: open them (tap the bag row) and take them into your hands.",
        keys: " Some are still in your pockets: open them (press I) and take them into your hands."
    }
};

/** Huda, with the cardboard and the pencil in front of her: they sit down to copy. */
export const HUDA_READY: Talk[] = [
    {
        speaker: "huda",
        text: "Cardboard, and a pencil! Come, sit beside me at the table. A steady hand and a slow afternoon, that is all a map is."
    },
    { speaker: "nour", text: "", emote: "love" }
];

/** Said as the work finishes: Nour has her own copy. */
export const HUDA_DONE: Talk[] = [
    { speaker: "huda", text: "There. The safe paths, just as the committee drew them. Look: your own, still smelling of pencil." },
    {
        speaker: "huda",
        text: "Mine stays on the wall where it belongs, and yours goes with you. Bring it back one day with something growing on it."
    }
];

/** Huda gives the pencil back, as the map is done: it is Amal's, and she counts them. */
export const HUDA_PENCIL: Talk[] = [
    {
        speaker: "huda",
        text: "And the pencil. It is Amal's, and she counts every one at the end of the day. Take it back to her before the light goes."
    }
];

/** Amal, when Nour brings the pencil back: the heart is filled. */
export const AMAL_BACK: Talk[] = [
    { speaker: "amal", text: "My fifth pencil! Well, my fourth. Eleven children will sleep better tonight, and so will I." },
    { speaker: "nour", text: "", emote: "love" },
    { speaker: "amal", text: "Come by when the school tent has a roof of its own. I will keep a bench for you." }
];

/** Amal, when Nour has the pencil but it is tucked in her pockets. */
export const AMAL_TUCKED: Talk[] = [
    {
        speaker: "amal",
        text: "Is that my pencil in your pocket? Take it out and put it in my hand, and I will not say another word about it."
    }
];

/** The quest line at each step of finding what the copy needs. */
export const QUEST_CARDBOARD: Message = "Find flat pieces of cardboard around Tent City: {found} of {goal}.";
export const QUEST_PENCIL = "Find the classroom tent, the long green one on the east side, and ask Amal for a pencil.";
export const QUEST_COPY = "Take the cardboard and the pencil to Huda in the blue tent.";
export const QUEST_COPYING = "Copy the committee's map with Huda.";

/** How to do each, shown with the quest line. */
export const HINT_CARDBOARD: ByInput = {
    touch: "Look for flat cardboard on the ground and press A beside a piece.",
    keys: "Look for flat cardboard on the ground and press Space beside a piece."
};
export const HINT_PENCIL: ByInput = {
    touch: "Follow the sound of the children to the long green tent, walk in and press A to speak to Amal.",
    keys: "Follow the sound of the children to the long green tent, walk in and press Space to speak to Amal."
};

/** Amal, the teacher, at the classroom tent: a pencil is lent, and Nour chooses how to promise it back. */
export const AMAL_PENCIL: Talk[] = [
    {
        speaker: "amal",
        text: "{player}! Mind the benches. You have caught me alone: the children are out on their play break, and lessons begin again soon."
    },
    { speaker: "nour", text: "", emote: "question" },
    {
        speaker: "amal",
        text: "A pencil? For Huda's map? I have eleven children and four pencils, and every one is counted at the end of the day.",
        choices: [
            { label: "I will bring it back by tonight.", value: "warm" },
            { label: "I will show the children how a map is drawn.", value: "teach" }
        ]
    }
];
export const AMAL_REPLY: Record<"warm" | "teach", Talk[]> = {
    warm: [
        { speaker: "amal", text: "Tonight, then. I will put a mark in my book, and one less in the children's pile." },
        { speaker: "nour", text: "", emote: "love" }
    ],
    teach: [
        { speaker: "amal", text: "They would love that! Keep it for as long as the map takes, and bring them a drawing." },
        { speaker: "nour", text: "", emote: "love" }
    ]
};
/** Amal, once she has lent the pencil. */
export const AMAL_AFTER: Line<Pick>[] = [
    {
        speaker: "amal",
        text: "The pencil is yours until the map is done. Mind the nub: it is bent from the children's chewing, but it still writes. Good luck to you both."
    }
];

/** Huda, when Nour comes with the things still in her pockets: how to open it and take them into her hands. */
export const HUDA_EQUIP: ByInput<Line<Pick>[]> = {
    touch: [
        {
            speaker: "huda",
            text: "You have them, but they are tucked away in your pockets. Tap the bag row, choose each one with A to take it into your hands, shut it with B, and show me what you hold."
        }
    ],
    keys: [
        {
            speaker: "huda",
            text: "You have them, but they are tucked away in your pockets. Press I to open them, choose each one with Space or Z to take it into your hands, shut them with I or X, and show me what you hold."
        }
    ]
};
