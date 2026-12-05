import type { Clock, Dialogue } from "@ragtechdev/pixel-engine";
import type { Travel, Unlock } from "../places/index.ts";
import type { DialogueSet, Page, Pamphlet, Phase, Pick, When } from "../content/types.ts";

export type { DialogueSet, Page, Pamphlet, Phase, Pick, When };

/** The errand for the map, in order: asking around, carrying Huda's kettle to Yousef, going back to Huda. */
export type Errand = "ask" | "kettle" | "return";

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
    /** How to do it, shown in turn with the quest once Nour is on her mission: the keys to press. "" when there is none. */
    readonly hint: string;
    /** The sun has set: every action is turned down until Nour sleeps in the family tent. */
    readonly night: boolean;
    /** Nour tries something in the dark: she says it is too dark. */
    tooDark(): void;
    /** Nour sleeps: the next morning begins at sunrise, with everything she did kept. */
    sleep(): void;
    /** Seconds into the opening shot over the camp and into the tent, or undefined once the first words have begun. */
    readonly openingTime: number | undefined;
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
    /** The keys that have opened routes on the map, from `"start"` on. A place is open when open routes lead to it (`reachable`). */
    readonly unlocked: readonly Unlock[];
    /** A route key is earned, and the ways it opens are marked safe on the map. */
    unlock(key: Unlock): void;
    /** Where the player has marked the house, once they have. */
    readonly marked: boolean;
    /** Talking to Huda, the neighbour who has the committee's map, in the blue tent's doorway. */
    huda(): void;
    /** The map opens or closes (only once Nour has it). */
    toggleMap(): void;
    /** Where Nour is: the place the head sits over when the map opens. */
    readonly mapHere: Travel;
    /** The place the head is over on the open map. */
    readonly mapCursor: Travel;
    /** An arrow on the open map: the head moves to the nearest open place that way, if there is one. */
    moveMapCursor(way: "up" | "down" | "left" | "right"): void;
    /** The mouse points at a place on the map: the head goes there, if it is open. */
    pointMap(place: Travel): void;
    /** A place is chosen on the map (the one under the head, or the one clicked): she is taken there, or the map shuts if she is there already. */
    chooseMap(place?: Travel): void;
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
