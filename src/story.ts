import { createClock, createDialogue, type Clock, type Dialogue, type Line } from "@ragtechdev/pixel-engine";

/** How Nour answers Salma. Both are fine: neither is a wrong answer. */
export type Pick = "warm" | "teach";

/** Where Day 1 has got to. Each step opens the next, and no action can skip or undo one. */
export type Phase = "tent" | "errand" | "map" | "walk" | "clearing" | "parts";
/** The errand for the map, in order: asking around, carrying Huda's kettle to Yousef, going back to Huda. */
export type Errand = "ask" | "kettle" | "return";

export const RUBBLE_GOAL = 6;
/** The piece of rubble the book is under. */
export const BOOK_AT = 4;
export const PARTS_GOAL = 5;

/** A page in Nour's notebook. `source` is where the claim comes from, to be re-checked and date-stamped before the game ships (docs/almanac/README.md). */
export interface Page {
    readonly id: string;
    readonly text: string;
    readonly source?: string;
}

const NOTE_A1: Page = {
    id: "A1",
    text: "Tens of millions of tonnes of rubble, and only part of it can be reused. Every piece has to be checked first.",
};
const NOTE_BOOK: Page = { id: "book", text: "Chapter 4: Build it yourself. Underlined twice." };

/** The committee's pamphlet, as printed. It is friendly to everyone and names no one who gave or took anything: the news is that Oliveland begins to rebuild. */
export interface Pamphlet {
    readonly masthead: string;
    readonly headline: string;
    readonly subhead: string;
    readonly paragraphs: readonly string[];
    readonly footer: string;
    /** Under the picture of the statesmen of the two lands shaking hands. */
    readonly caption: string;
}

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

/** Seconds the tent is shown before the first line is said, so the player can watch the family for a moment. */
export const OPENING_PAUSE = 4;

/** The opening, inside the family tent: first the family, then the father comes in with the pamphlet. */
const TENT_BEFORE: Line<Pick>[] = [
    { speaker: "Lina", text: "Is it morning already? I was dreaming about the olive tree!" },
    { speaker: "Mother", text: "Shh. Let your sister drink her tea." },
    { speaker: "Rana", text: "Mother, listen! Someone is coming, and he is walking very fast." },
    { speaker: "Mother", text: "That is your father's step outside. And he is hurrying, which is not like him." }
];
/** The father gives the newspaper to the mother, who holds it out for Nour. Nour then walks to her mother by herself and takes it. */
const TENT_PAMPHLET: Line<Pick>[] = [
    { speaker: "Father", text: "Good news, all of you! The committee has printed it. It is real, it is here, in black and white!" },
    { speaker: "Lina", text: "Read it! Read it out loud!" },
    { speaker: "Rana", text: "Is it about the house? Is it about the house?" },
    { speaker: "Mother", text: "Let me see. ... Oh, my eyes are slow this early. Nour, come and take it. You read it for us." }
];
/** Nour takes the newspaper from her mother; when this is said it opens on screen (`pamphletOpen`). */
const TENT_TAKE: Line<Pick>[] = [
    { speaker: "Mother", text: "Here. Mind the corners. It is precious." },
    { speaker: "Nour", text: "Thank you, Mother. Let me read it to you." }
];
/** After the pamphlet is read. */
const TENT_AFTER: Line<Pick>[] = [
    { speaker: "Nour", text: "\"Bring a scarf, a kettle and a neighbour.\" That is us, all of us. We are ready." },
    { speaker: "Mother", text: "Friendly words, and true ones. Now we rebuild!" },
    { speaker: "Father", text: "Our street, our house. It is safe to go back, Nour!" },
    { speaker: "Lina", text: "Bring me something from the house! Anything at all!" },
    { speaker: "Rana", text: "Can I come too?" },
    { speaker: "Mother", text: "Not yet, little one. The paths are only just marked, so one of us walks them first." },
    { speaker: "Mother", text: "Nour, go to the old house. See what is standing, and come back and tell us. Then we will all come." },
    { speaker: "Nour", text: "Everything in the camp has moved since I last walked it. I will need the committee's map, the one with the safe paths." },
    { speaker: "Mother", text: "They gave one to a neighbour to keep for everyone. Ask around, someone will know who." },
    { speaker: "Nour", text: "Then I will ask around. I will be back soon, I promise." }
];
/** Huda has the map, but her arms are full: she asks for one small favour first. */
const HUDA_ASK: Line<Pick>[] = [
    { speaker: "Huda", text: "Nour! You look like someone with an errand." },
    { speaker: "Nour", text: "Good morning, Huda. Mother is sending me to our old house. They say you have the committee's map of the safe paths?" },
    { speaker: "Huda", text: "I do, folded in my sleeve. But look at me, blankets up to my chin. Could you take this kettle to Yousef first? He has been sitting out there since dawn with no tea." },
    { speaker: "Nour", text: "Of course. I will be quick." },
    { speaker: "Huda", text: "Then come back, and the map is yours." }
];
/** Huda, while Nour is still carrying the kettle. */
const HUDA_WAIT: Line<Pick>[] = [{ speaker: "Huda", text: "Yousef is out in the camp, sitting by his tent. He will be glad of it." }];
/** Nour hands the kettle to Yousef. */
const YOUSEF_KETTLE: Line<Pick>[] = [
    { speaker: "Nour", text: "Good morning, Yousef. Huda sent this, with her love." },
    { speaker: "Yousef", text: "A kettle! An old man could cry. Tell her I owe her a cup, and that she is a wonder." },
    { speaker: "Nour", text: "I will tell her." }
];
/** Huda, once the kettle has been delivered: the map. */
const HUDA_MAP: Line<Pick>[] = [
    { speaker: "Huda", text: "Did he smile? He did not, he never does. Good. Here: folded in my sleeve since the committee drew the safe paths." },
    { speaker: "Huda", text: "Take it. Bring it back one day with something growing on it." }
];
/** What Nour says on getting the map: on a touch screen the map is the Start button on the pad, otherwise the icon in the corner. */
const mapGot = (touch: boolean): Line<Pick>[] => [
    { speaker: "Nour", text: touch ? "Thank you, Huda. I will keep it close. Press the Start button on the controls whenever you want it." : "Thank you, Huda. I will keep it close. The map is in the corner of the screen: click it, or press M." }
];
const ARRIVE: Line<Pick>[] = [
    { speaker: "Nour", text: "..." },
    { speaker: "Nour", text: "Our wall is still standing. That is a good place to begin." },
    { speaker: "Nour", text: "One piece at a time. We can do this." }
];
const NOT_YET: Line<Pick>[] = [{ speaker: "Nour", text: "Not yet. Mother asked me to find our house first." }];
const KETTLE: Line<Pick>[] = [{ speaker: "Nour", text: "Still here. A little dented, like the rest of us, and still good for tea." }];

const BOOK: Line<Pick>[] = [
    { speaker: "Nour", text: "Chapter 4: Build it yourself. I underlined that twice." },
    { speaker: "Nour", text: "I was fifteen, and sure that anything could be mended with enough patience. I still believe it." }
];
const SALMA: Line<Pick>[] = [
    { speaker: "Salma", text: "Nour! Is that a book?" },
    { speaker: "Nour", text: "It is my very old plan, from when I was fifteen." },
    {
        speaker: "Salma",
        text: "I have a keyboard. It's sitting in a box. Do you want it?",
        choices: [
            { label: "Yes. And thank you.", value: "warm" },
            { label: "Yes. Let's learn how it works together.", value: "teach" }
        ]
    }
];
const SALMA_REPLY: Record<Pick, Line<Pick>[]> = {
    warm: [{ speaker: "Salma", text: "Here. It's yours." }],
    teach: [{ speaker: "Salma", text: "Deal! You'll show me?" }]
};

/** What the game should draw or do after something happened. */
export type Outcome = "nothing" | "cleared" | "locked";

export interface Story {
    readonly dialogue: Dialogue<Pick>;
    readonly clock: Clock;
    readonly phase: Phase;
    /** Where the errand for the map has got to. */
    readonly errand: Errand;
    /** Nour is carrying Huda's kettle. */
    readonly carryingKettle: boolean;
    /** The kettle just passed from one pair of hands to another: `huda` to Nour, or Nour to `yousef`. Read once. */
    takeKettleHandoff(): "huda" | "yousef" | undefined;
    /** Nour speaks to Yousef: true if it was the kettle he was given (the game then draws the hand-over). */
    yousef(): boolean;
    /** What the quest line says, or "" when there is no task. */
    readonly quest: string;
    readonly cleared: number;
    readonly parts: readonly string[];
    readonly pages: readonly Page[];
    /** The answer Nour gave Salma, once she has. */
    readonly answer: Pick | undefined;
    /** True while talking: the hero stands still. */
    readonly busy: boolean;
    /** True while the father walks in through the gap in the tent wall: no one speaks until he arrives. */
    readonly fatherEntering: boolean;
    /** The father has come in: from then on he stays in the tent, whoever speaks. */
    readonly fatherIn: boolean;
    /** The father has reached the group: the pamphlet changes hands. */
    fatherArrived(): void;
    /** Who is holding the newspaper: the mother, once the father has given it to her, until Nour takes it from her. */
    readonly newspaperWith: "mother" | "nour" | undefined;
    /** Nour takes the newspaper from her mother (A, facing her). False when there is nothing to take. */
    takePamphlet(): boolean;
    /** The pamphlet is open on screen: the hero waits until it is put down. */
    readonly pamphletOpen: boolean;
    /** The pamphlet is put down (A, B or a tap) and the talk goes on. */
    closePamphlet(): void;
    /** Nour has the map, so it can be opened. */
    readonly hasMap: boolean;
    /** The map is open: the hero stands still and the sheet is shown. */
    readonly mapOpen: boolean;
    /** Where the player has marked the house, once they have. */
    readonly marked: boolean;
    /** Talking to Huda, the neighbour who has the committee's map, in the blue tent's doorway. */
    huda(): void;
    /** The map opens or closes (only once Nour has it). */
    toggleMap(): void;
    /** The player chose the house on the map. */
    markHouse(): void;
    /** The player chose the camp on the map. */
    markCamp(): void;
    /** Where the map is taking Nour, until the game has taken her: the camp or the house. */
    takeTrip(): "camp" | "house" | undefined;
    /** The hero walked into the old house's yard. */
    arrive(): void;
    /** Ends the quiet pause at the start of the day at once, so the first words come now. Does nothing once they have begun. */
    skipOpening(): void;
    /** Someone says a line: a neighbour, in the camp or a tent. */
    speak(speaker: string, text: string): void;
    /** The kettle in the ruin was spoken to. */
    kettle(): void;
    /** A piece of rubble in front of Nour was cleared. */
    rubble(): Outcome;
    update(dt: number): void;
}

/** `touch` says whether the touch controls are showing right now; it only changes how the map is named in the words. */
export function createStory(touch: () => boolean = () => false): Story {
    const dialogue = createDialogue<Pick>({ speed: 45 });
    const clock = createClock({ dayLength: 240, hour: 6 });
    let phase: Phase = "tent";
    let errand: Errand = "ask";
    let kettleHandoff: "huda" | "yousef" | undefined;
    let mapOpen = false;
    let fatherEntering = false;
    let fatherIn = false;
    let pamphletOpen = false;
    let newspaperWith: "mother" | "nour" | undefined;
    let marked = false;
    let trip: "camp" | "house" | undefined;
    let cleared = 0;
    let parts: string[] = [];
    let pages: Page[] = [];
    let answer: Pick | undefined;
    // What happens when the line being said is finished, in order.
    let after: (() => void)[] = [];
    let wasActive = false;

    const say = (lines: Line<Pick>[], then?: () => void) => {
        after = then ? [then] : [];
        dialogue.start(lines);
    };
    // The day opens inside the family tent: the player gets a moment to look at it before anyone speaks.
    let openingIn: number | undefined = OPENING_PAUSE;
    const note = (page: Page) => {
        if (!pages.some((p) => p.id === page.id)) pages = [...pages, page];
    };

    const quest = () =>
        phase === "tent"
            ? newspaperWith === "mother"
                ? "Mother is holding out the newspaper."
                : ""
            : phase === "errand"
              ? errand === "ask"
                ? "Ask around the camp: which neighbour has the committee's map of the safe paths?"
                : errand === "kettle"
                  ? "Take Huda's kettle to Yousef, out in the camp."
                  : "Go back to Huda in the blue tent for the map."
              : phase === "map"
                ? touch() ? "Press the Start button on the controls and choose your old house." : "Open the map in the corner (or press M) and choose your old house."
                : phase === "walk"
                  ? ""
                  : phase === "clearing"
                    ? `Clear ${RUBBLE_GOAL} pieces of rubble: ${Math.min(cleared, RUBBLE_GOAL)} of ${RUBBLE_GOAL}.`
                    : "Find parts for a computer.";

    return {
        dialogue,
        clock,
        get phase() {
            return phase;
        },
        get errand() {
            return errand;
        },
        get carryingKettle() {
            return phase === "errand" && errand === "kettle";
        },
        takeKettleHandoff() {
            const who = kettleHandoff;
            kettleHandoff = undefined;
            return who;
        },
        yousef() {
            if (dialogue.active || phase !== "errand" || errand !== "kettle") return false;
            kettleHandoff = "yousef";
            say(YOUSEF_KETTLE, () => {
                errand = "return";
            });
            return true;
        },
        get quest() {
            return quest();
        },
        get cleared() {
            return cleared;
        },
        get parts() {
            return parts;
        },
        get pages() {
            return pages;
        },
        get answer() {
            return answer;
        },
        get busy() {
            return dialogue.active;
        },
        get fatherIn() {
            return fatherIn;
        },
        get fatherEntering() {
            return fatherEntering;
        },
        fatherArrived() {
            if (!fatherEntering) return;
            fatherEntering = false;
            say(TENT_PAMPHLET, () => {
                newspaperWith = "mother";
            });
        },
        get newspaperWith() {
            return newspaperWith;
        },
        takePamphlet() {
            if (newspaperWith !== "mother" || dialogue.active) return false;
            newspaperWith = "nour";
            say(TENT_TAKE, () => {
                pamphletOpen = true;
            });
            return true;
        },
        get pamphletOpen() {
            return pamphletOpen;
        },
        closePamphlet() {
            if (!pamphletOpen) return;
            pamphletOpen = false;
            say(TENT_AFTER, () => {
                phase = "errand";
            });
        },
        get hasMap() {
            return phase !== "tent" && phase !== "errand";
        },
        get mapOpen() {
            return mapOpen;
        },
        get marked() {
            return marked;
        },
        huda() {
            if (dialogue.active) return;
            if (phase !== "errand") {
                say([{ speaker: "Huda", text: "Go on, the map will show you the way." }]);
                return;
            }
            if (errand === "ask") {
                // The favour first: the kettle passes from her hands to Nour's as the talk ends.
                say(HUDA_ASK, () => {
                    errand = "kettle";
                    kettleHandoff = "huda";
                });
                return;
            }
            if (errand === "kettle") {
                say(HUDA_WAIT);
                return;
            }
            say(HUDA_MAP, () => {
                phase = "map";
                say(mapGot(touch()));
            });
        },
        toggleMap() {
            if (dialogue.active || (phase !== "map" && phase !== "walk" && phase !== "clearing" && phase !== "parts")) return;
            mapOpen = !mapOpen;
        },
        markHouse() {
            if (!mapOpen) return;
            mapOpen = false;
            marked = true;
            trip = "house";
            if (phase === "map") phase = "walk";
        },
        markCamp() {
            if (!mapOpen) return;
            mapOpen = false;
            trip = "camp";
        },
        takeTrip() {
            const to = trip;
            trip = undefined;
            return to;
        },
        arrive() {
            if (dialogue.active || phase !== "walk") return;
            say(ARRIVE, () => {
                phase = "clearing";
            });
        },
        skipOpening() {
            if (openingIn !== undefined) openingIn = 0;
        },
        speak(speaker, text) {
            if (!dialogue.active) say([{ speaker, text }]);
        },
        kettle() {
            if (!dialogue.active) say(KETTLE);
        },
        rubble() {
            if (dialogue.active) return "nothing";
            if (phase !== "clearing" && phase !== "parts") {
                say(NOT_YET);
                return "locked";
            }
            cleared += 1;
            if (cleared === 1) note(NOTE_A1);
            if (cleared === BOOK_AT && phase === "clearing") {
                // The book, then Salma over the wall, then the keyboard: one quiet run of talk, not a crisis.
                say(BOOK, () => {
                    phase = "parts";
                    note(NOTE_BOOK);
                    say(SALMA, () => {
                        answer = dialogue.picks[dialogue.picks.length - 1];
                        const reply = SALMA_REPLY[answer ?? "warm"];
                        say(reply, () => {
                            parts = [...parts, "keyboard"];
                        });
                    });
                });
            }
            return "cleared";
        },
        update(dt) {
            if (openingIn !== undefined && !dialogue.active) {
                openingIn -= dt;
                if (openingIn <= 0) {
                    openingIn = undefined;
                    say(TENT_BEFORE, () => {
                        fatherEntering = true;
                        fatherIn = true;
                    });
                }
            }
            clock.update(dt);
            dialogue.update(dt);
            // A line finishing is what moves the story on.
            if (wasActive && !dialogue.active) {
                const next = after;
                after = [];
                for (const run of next) run();
            }
            wasActive = dialogue.active;
        }
    };
}
