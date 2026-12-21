import type { Clock, Dialogue } from "@ragtechdev/pixel-engine";
import type { Travel, Unlock } from "../places/index.ts";
import type { Body } from "../systems/stamina/rules.ts";
import type { DialogueSet, Page, Pamphlet, Phase, Pick, When } from "../content/types.ts";

export type { DialogueSet, Page, Pamphlet, Phase, Pick, When };

/**
 * The errand for the map, in order: asking around, carrying Huda's kettle to Yousef, finding Sami, carrying his battery to Mazen at the
 * solar station, going back to Huda, then gathering what a second copy of the map needs (cardboard and a pencil) and copying it with her.
 */
export type Errand = "ask" | "kettle" | "sami" | "battery" | "return" | "gather";

/** Where Nour's phone is: not hers yet, in her hand, or on the solar station charging. */
export type PhoneState = "none" | "held" | "station";

/** How a payment is made: with paper cash, or digital coins on the phone. */
export type Way = "cash" | "digital";

/** A neighbour Nour has built some trust with: `points` become `hearts` (two to a heart). */
export interface Relationship {
    readonly id: string;
    readonly name: string;
    readonly points: number;
    readonly hearts: number;
}

/** A heart has just grown: shown for a moment. `seq` changes each time, so the screen can tell it is a new one. */
export interface HeartPop {
    readonly id: string;
    readonly name: string;
    readonly hearts: number;
    readonly seq: number;
}

/** What the game should draw or do after something happened. */
export type Outcome = "nothing" | "cleared" | "locked";

/** A saved game's story: everything the day remembers, as plain data, and the time. */
export interface StorySave {
    readonly state: Readonly<Record<string, unknown>>;
    readonly day: number;
    readonly hour: number;
}

export interface Story {
    /** The settings sheet: Esc or the cog opens it, the game waits, and it offers a new game (after asking). */
    readonly settings: import("../systems/settings/rules.ts").SettingsView;
    toggleSettings(): void;
    closeSettings(): void;
    moveSettings(way: "up" | "down" | "left" | "right"): void;
    /** Chooses an option: the one under the cursor, or the one at `index` (a click). */
    chooseSettings(index?: number): void;
    /** B: back one step, or shut it. */
    backSettings(): void;
    /** She has said yes to starting again: read once. */
    takeNewGame(): boolean;
    /** The story as plain data, to keep (a saved game). */
    snapshot(): StorySave;
    /** Puts the story back as it was saved; the opening is over and nobody is mid-sentence. */
    restore(save: StorySave): void;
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
    /** What Nour is carrying for a neighbour, if anything. */
    readonly carrying: "kettle" | "battery" | "phone" | "bag" | undefined;
    /** Sami has just given Nour his battery. Read once. */
    takeBatteryHandoff(): "sami" | undefined;
    /** Mazen has held out Nour's phone. Read once. */
    takePhoneHandoff(): "mazen" | undefined;
    /** The phone has landed in Nour's hands: it becomes hers. */
    phoneArrived(): void;
    /** Nour speaks to Sami: true if it was the favour (the battery is then handed over once he has finished). */
    sami(): boolean;
    /** Nour speaks to Amal: true if it was about the pencil for the copy. */
    amal(): boolean;
    /** Nour picks up the piece of cardboard at this place in `CARDBOARD`. */
    pickCardboard(i: number): void;
    /** The pieces she has picked up. */
    readonly cardboardTaken: readonly number[];
    /** Copying the map with Huda: walking to her table, or working there while the day goes by. */
    readonly copying: "walk" | "work" | undefined;
    /** How far the copying has come, from 0 to 1 (0 while they are not yet working). */
    readonly copyProgress: number;
    /** The piece of cardboard just picked up (its place in `CARDBOARD`) and the pencil just passed: read once, to draw them flying to Nour. */
    takeCardboardHandoff(): number | undefined;
    takePencilHandoff(): "amal" | "huda" | undefined;
    /** The thing in the air has landed in her hands: it joins the bag. */
    itemArrived(item: string): void;
    /** What has just gone into her bag, read once, for the + and the small pictures over her head. */
    takeGains(): string[];
    /** What her hands hold, one entry for each thing; the bag's contents by id; and its size and how full it is. */
    readonly held: readonly string[];
    readonly bag: Readonly<Record<string, number>>;
    readonly bagSize: number;
    /** How many things her hands can hold at once. */
    readonly handSize: number;
    readonly bagUsed: number;
    /** She has kept something in the bag before, so the tip about how is no longer shown. */
    readonly keptEver: boolean;
    /** Her hands are not empty: B keeps what she holds. */
    readonly holding: boolean;
    /** The things she holds out to hand over, until they reach the neighbour. */
    readonly offering: readonly string[];
    /** The pockets panel: the things in it (kept ones first, then those in her hands) and the cursor. */
    readonly panel:
        | {
              readonly cursor: number;
              /** The box in the tent is open: its things follow in `units`, marked `boxed`. */
              readonly box?: boolean;
              readonly units: readonly { readonly id: string; readonly held: boolean; readonly boxed?: boolean }[];
          }
        | undefined;
    /** B or E: she keeps what she holds in the bag. */
    keepHeld(): void;
    toggleBag(): void;
    movePanel(way: "up" | "down" | "left" | "right"): void;
    choosePanel(): void;
    closePanel(): void;
    /** She has chosen what to give: read once, to draw it flying to the neighbour. */
    takeGiveHandoff(): "huda" | undefined;
    /** The things have reached the neighbour. */
    giveArrived(): void;
    /** Both are seated at the table: the work begins. */
    beginCopy(): void;
    /** Nour speaks to Mazen: true if it was the battery he was given (the game then draws the hand-over). */
    mazen(): boolean;
    /**
     * Nour meets a neighbour (before they say their usual words): the first chat of a day earns a little trust from a neighbour with
     * hearts, and a heart event that has come due begins. True if an event began (so their usual words are not said as well).
     */
    meet(who: string): boolean;
    /** The neighbours Nour has built trust with, in the order of `FRIENDS`. */
    readonly relationships: readonly Relationship[];
    /** The hearts panel is on screen: Nour has met enough neighbours for it to mean something. */
    readonly heartsShown: boolean;
    /** The heart that just grew, until the next one. */
    readonly heartPop: HeartPop | undefined;
    /** What Nour can do, from the neighbours who taught her. */
    readonly skills: readonly string[];
    /** What Nour has been given, by count. */
    readonly items: Readonly<Record<string, number>>;
    /** Nour's stamina, in olives, out of `maxStamina`. */
    readonly stamina: number;
    readonly maxStamina: number;
    /** How worn out she is from days of work, out of 10. Never shown as a number: see `body`. */
    readonly fatigue: number;
    /** How she looks: tired, worn, spent, weary, drained or lying where she fell. There is no meter, so the body is what shows it. */
    readonly body: Body;
    /** Whether Nour stands still this frame: what her body does when a state is reached waits while she walks. */
    heroStill(still: boolean): void;
    /** Nothing else is going on (no talking, no hand-over, no fade): a tired state she has reached may be acted out now. */
    heroFree(free: boolean): void;
    /** Nour is eating: she chews, with the food in her hand, and her olives fill. */
    readonly eating: boolean;
    /** Her mother has just passed her bread. Read once. */
    takeBreadHandoff(): "mother" | undefined;
    /** The bread has landed in Nour's hands: she eats it. */
    breadArrived(): void;
    /** Bedtime, after supper: her mother's bread, the walk to her mattress and lying on it. */
    beginBed(): void;
    lieDown(): void;
    readonly bedStage: "meal" | "walk" | "lie" | undefined;
    /** Nour has her phone (in her hand or charging at the station). */
    readonly hasPhone: boolean;
    /** Where the phone is, and how charged (a percent). */
    readonly phoneState: PhoneState;
    readonly phoneCharge: number;
    /** The phone is in her hand with some charge: the clock shows and the wallet works. */
    readonly phoneUsable: boolean;
    /** Digital coins in the phone's wallet, and paper notes in her pocket. */
    readonly coins: number;
    readonly cash: number;
    /** The purse is on screen. */
    readonly cashShown: boolean;
    /** Nour uses the solar station: leaves her phone to charge, or takes it back. */
    station(): void;
    /** Why `way` cannot pay `price` right now, in Nour's own words, or undefined when it can. */
    cannotPay(way: Way, price: number): string | undefined;
    /** Pays `price` with `way`: false (nothing changes) if she cannot. */
    pay(way: Way, price: number): boolean;
    /** Gets `amount` in `way`: false (nothing changes) if digital coins cannot be received because the phone is not usable. */
    earn(way: Way, amount: number): boolean;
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
    /** She has lain down on the mattress: the game runs supper, then sleep. */
    readonly bedtime: boolean;
    /** She uses the mattress. */
    layDown(): void;
    /** Nour tries something in the dark: she says it is too dark. */
    tooDark(): void;
    /** Nour sleeps: the next morning begins at sunrise, with everything she did kept. */
    sleep(): void;
    /** She has lain where she fell her time: the scene carries her off to Huda's tent. */
    readonly faintOver: boolean;
    /** Nour is carried to the cot: the day is gone, the next morning begins, and she says so. */
    carryOff(): void;
    /** Seconds into the opening shot over the camp and into the tent, or undefined once the first words have begun. */
    readonly openingTime: number | undefined;
    readonly cleared: number;
    readonly parts: readonly string[];
    readonly pages: readonly Page[];
    /** The answer Nour gave Salma, once she has. */
    readonly answer: Pick | undefined;
    /** True while talking: the hero stands still. */
    readonly busy: boolean;
    /** The mark over Nour's head while her beat of a conversation lasts (she never speaks in a box). */
    readonly nourEmote: string | undefined;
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
    /** Her programming book is open on screen: the hero waits until it is shut. */
    readonly bookOpen: boolean;
    closeBook(): void;
    /** The pamphlet is open on screen: the hero waits until it is put down. */
    readonly pamphletOpen: boolean;
    /** The pamphlet is put down (A, B or a tap) and the talk goes on. */
    closePamphlet(): void;
    /** Nour has the map, so it can be opened. */
    readonly hasMap: boolean;
    /** The card in the middle of the screen (an item received, an achievement), while it is open. */
    readonly notice: import("../content/types.ts").Notice | undefined;
    /** The card is put away (A, B or a tap) and the story goes on. */
    closeNotice(): void;
    /** The map icon is on the HUD: it appears once the map has flown there from Nour's hands. */
    readonly mapIconShown: boolean;
    /** Nour has been told she has the map and it is to fly to the icon. Read once. */
    takeMapStow(): boolean;
    /** The map has landed at the icon. */
    mapStowed(): void;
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
    /** A trip between the camp and Fig Lane has been made: the clock moves on (never past sunset). */
    spendTravel(): void;
    /** The hero walked into the old house's yard. */
    arrive(): void;
    /** Ends the quiet pause at the start of the day at once, so the first words come now. Does nothing once they have begun. */
    skipOpening(): void;
    /** Someone says a line: a neighbour, in the camp or a tent. */
    speak(speaker: string, text: string): void;
    /** The kettle in the ruin was spoken to. */
    kettle(): void;
    /** She looks at a house on Fig Lane (its place in `HOUSES`): a clue, or the moment she knows it is hers. */
    house(index: number): void;
    /** She has found her house. */
    readonly homeFound: boolean;
    /** She means to clear a pile of rubble (`mine`: one of hers): false, with her thought, if she cannot yet. */
    canClear(mine: boolean): boolean;
    /** A piece of rubble was cleared, its pile's top-left tile (where a book may have been). */
    rubble(pile: { x: number; y: number }): Outcome;
    /** Clearing a pile that is not hers: it spends her strength and changes nothing in the story. */
    practise(): void;
    practicable(): boolean;
    /** She tries the pile wedged in the doorway too soon: true if that was the talk. */
    wedged(): boolean;
    /** The door of her house is clear: she can walk in. */
    readonly doorOpen: boolean;
    /** She has walked in at her front door. */
    homeEntered(): void;
    /** Time passes as she works at a pile: this share of the work is done. */
    workTime(fraction: number): void;
    /** She shows Mazen her laptop: true if that was what the talk was. */
    mazenLaptop(): boolean;
    /** She shows Sami her laptop: true if that was what the talk was. */
    samiLaptop(): boolean;
    /** Something has come out of the rubble to fly up into her hands: what, and the pile it flew from. Read once. */
    takeFind(): { id: string; x: number; y: number } | undefined;
    /** A stretch of time is passing: what it is for. Read once. The game fades the screen and calls `passed`. */
    takePassage(): "read" | undefined;
    /** The screen is dark: the time has gone by, and what follows begins. */
    passed(kind: "read"): void;
    /** Salma, coming out of the rubble with the keyboard: where she is in it, if she is. */
    readonly salma: "emerge" | "walk" | "talk" | "leave" | undefined;
    /** Salma has climbed out and begins to walk to Nour. */
    salmaWalks(): void;
    /** Salma is beside Nour: they talk. */
    salmaHere(): void;
    /** Salma has gone back to her rubble. */
    salmaLeft(): void;
    /** Salma holds out the keyboard: read once. */
    takeKeyboardHandoff(): boolean;
    /** Her old laptop has been found under the rubble. */
    readonly laptopFound: boolean;
    /** The people whose numbers are in her phone, and whether the contact book is open. */
    readonly contacts: readonly string[];
    readonly contactsOpen: boolean;
    toggleContacts(): void;
    closeContacts(): void;
    /** The box in the family tent: put what she holds in it, or take it out. */
    useBox(): void;
    /** Her family sees her hands and pockets full: true if they said where to put it. */
    stashHint(who: string): boolean;
    /** What is in the box, by id. */
    readonly boxed: Readonly<Record<string, number>>;
    /** Too tired to clear rubble (no olives left): she rests and the pile waits. */
    tired(): boolean;
    /** The shelter's give-out is open: the table is set and the neighbours are queueing. */
    readonly aidOpen: boolean;
    /** Nour has brought food home: the table in the tent is filled. */
    readonly tableFilled: boolean;
    /** Nour speaks to Dalia at the table: true if it was the give-out. */
    aidServe(): boolean;
    /** Nour speaks to her mother with food in the bag: true if she handed it over. */
    deliver(): boolean;
    /** Night in the tent: the family's supper, once a day; true if it began. */
    supper(): boolean;
    /** Nour speaks to a neighbour who trades: true if an offer began. */
    trade(who: string): boolean;

    update(dt: number): void;
}
