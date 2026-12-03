import type { Clock, Dialogue } from "@ragtechdev/pixel-engine";

/** How Nour answers Salma. Both are fine: neither is a wrong answer. */
export type Pick = "warm" | "teach";

/** Where Day 1 has got to. Each step opens the next, and no action can skip or undo one. */
export type Phase = "tent" | "errand" | "map" | "walk" | "clearing" | "parts";

/** The errand for the map, in order: asking around, carrying Huda's kettle to Yousef, going back to Huda. */
export type Errand = "ask" | "kettle" | "return";

/**
 * A page in Nour's notebook. `source` is where the claim comes from, to be re-checked and date-stamped before the game ships
 * (docs/almanac/README.md).
 */
export interface Page {
    readonly id: string;
    readonly text: string;
    readonly source?: string;
}

/**
 * The committee's pamphlet, as printed. It is friendly to everyone and names no one who gave or took anything: the news is that Oliveland
 * begins to rebuild.
 */
export interface Pamphlet {
    readonly masthead: string;
    readonly headline: string;
    readonly subhead: string;
    readonly paragraphs: readonly string[];
    readonly footer: string;
    /** Under the picture of the statesmen of the two lands shaking hands. */
    readonly caption: string;
}

/** When a set of lines applies. Leave a key out and it applies to any value of it; a set with more keys is more specific and is heard first. */
export interface When {
    readonly chapter?: number;
    readonly day?: number;
    /** One phase of the day, or several. */
    readonly phase?: Phase | readonly Phase[];
}

/** What one person says in turn when `when` holds, on top of what they say on any day (`content/characters/`). */
export interface DialogueSet {
    /** The person's id (`PersonDef.id`). */
    readonly who: string;
    readonly when?: When;
    readonly lines: readonly string[];
}

/** What the game should draw or do after something happened. */
export type Outcome = "nothing" | "cleared" | "locked";

export interface Story {
    /** Which chapter and which day of it the story is in. */
    readonly chapter: number;
    readonly day: number;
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
