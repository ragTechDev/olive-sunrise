import type { Travel, Unlock } from "../places/index.ts";
import { STAMINA_START } from "../systems/stamina/tuning.ts";
import type { Notice } from "../content/types.ts";
import type { Errand, HeartPop, PhoneState, Page, Phase, Pick } from "./types.ts";

/** Everything the opening arc remembers. The steps in `ch1/opening/` read and change it; `createStory` shows it to the rest of the game. */
export interface StoryState {
    phase: Phase;
    errand: Errand;
    /** The kettle just passed from one pair of hands to another, until the game has drawn it. */
    kettleHandoff: "huda" | "yousef" | undefined;
    /** Sami has just given Nour his battery, until the game has drawn it. */
    batteryHandoff: "sami" | undefined;
    /** Mazen has just held out Nour's phone, until the game has drawn it flying to her. */
    phoneHandoff: "mazen" | undefined;
    /** The map has been told of and is to fly from Nour's hands to the icon (read once), and has landed there: only then is the icon shown. */
    mapStowAsked: boolean;
    /** The card in the middle of the screen, while one is open (words: `Notice`). */
    notice: Notice | undefined;
    mapStowed: boolean;
    /** The phone has landed and Nour holds it while she is glad of it. */
    phoneReceiving: boolean;
    /** Trust in each neighbour, in points (two to a heart). Only ever goes up. */
    hearts: Record<string, number>;
    /** The day each neighbour last had their first chat with Nour, so it earns trust once a day. */
    chatDay: Record<string, number>;
    heartPop: HeartPop | undefined;
    heartsShown: boolean;
    /** Heart events that have happened, by id. */
    eventsDone: string[];
    skills: string[];
    items: Record<string, number>;
    /** Nour's phone: not yet hers, in her hand, or on Mazen's shelf charging. `charge` is a percent. */
    phone: { state: PhoneState; charge: number };
    /** Digital coins in the phone's wallet, and paper notes in her pocket. */
    coins: number;
    cash: number;
    /** The purse is on screen: it appears when she is first given notes. */
    cashShown: boolean;
    /** The phone's low and flat battery have been mentioned. */
    lowSaid: boolean;
    flatSaid: boolean;
    /** Nour's stamina, in olives (docs/systems/stamina.md): food fills it, heavy work spends it. */
    stamina: number;
    /** How worn out she is from days of hard work (docs/systems/stamina.md): sleep takes only part of it off. Nothing on screen shows the number. */
    fatigue: number;
    /** She has passed out and lies on the ground: seconds left until she wakes. */
    fainted: { left: number } | undefined;
    /** The state of body she was last seen in, so a step worse is noticed once, and what she is acting out because of it (docs/systems/stamina.md). */
    seen: { tiredness: "fine" | "tired" | "worn" | "spent"; wear: "none" | "weary" | "drained" };
    beat: { kind: "tired" | "worn" | "spent" | "weary" | "drained"; time: number } | undefined;
    /** The bread her mother passes her at the start of the day, until the game has drawn it. */
    breadHandoff: "mother" | undefined;
    /** Nour is eating, so her stamina is filling: seconds left, and how many in all, and the olives it runs from and to. */
    eating: { left: number; total: number; from: number; to: number } | undefined;
    /** The shelter's give-out: open (the table is set and the queue is out), and whether Nour has had her share and delivered the bag. */
    aidOpen: boolean;
    aidDay: number;
    aidServed: boolean;
    aidDelivered: boolean;
    /** The day the family's supper was had, so it is had once a day. */
    supperDay: number;
    /** The pieces of cardboard Nour has picked up, by place in `CARDBOARD`. */
    cardboardTaken: number[];
    /** A piece of cardboard Nour has just picked up (its place in `CARDBOARD`) and the pencil Amal has just passed her, until the game has drawn them flying to her. */
    cardboardHandoff: number | undefined;
    pencilHandoff: "amal" | "huda" | undefined;
    /** Amal lent the pencil and has not had it back yet. */
    pencilOwed: boolean;
    /** Things that have just gone into her bag, until the game has shown them: a + and their small pictures over her head. */
    gained: string[];
    /** What her hands hold, one entry for each thing (the same things are counted in `items` too). */
    held: string[];
    /** What her hands show while she holds them out to hand over: the things she chose, until they have reached the neighbour. */
    offering: string[];
    /** She has chosen what to give and it is on its way: the game draws it flying to the neighbour. */
    giveHandoff: "huda" | undefined;
    /** She has kept something in her bag at least once, so the tip on how no longer shows. */
    keptEver: boolean;
    /** The pockets panel, open to look inside and take things out. */
    panel: { cursor: number; box?: boolean } | undefined;
    /** The copy of the map: the two walk to Huda's table, then work side by side while the day goes by. */
    copy: { stage: "walk" | "work"; left: number } | undefined;
    mapOpen: boolean;
    /** Where Nour is, as far as the map goes: the place her head sits over when it opens. */
    here: Travel;
    /** The place the head is over on the open map. */
    cursor: Travel;
    unlocked: Unlock[];
    fatherEntering: boolean;
    fatherIn: boolean;
    pamphletOpen: boolean;
    /** Her programming book is open on screen. */
    bookOpen: boolean;
    /** The dusk line has been said today. */
    duskSaid: boolean;
    /** The bedtime routine after supper: her mother's bread (`meal`), the walk to her mattress (`walk`), and lying on it (`lie`). */
    bedStage: "meal" | "walk" | "lie" | undefined;
    /** She has lain down on the mattress: supper, if it is not yet had, and then sleep. */
    bedtime: boolean;
    /** Which "too dark" answer comes next. */
    darkLine: number;
    newspaperWith: "mother" | "nour" | undefined;
    marked: boolean;
    trip: "camp" | "house" | undefined;
    cleared: number;
    /** She has found which house on Fig Lane is hers. */
    homeFound: boolean;
    /** Things that have come out of the rubble and are to fly up into her hands, one at a time: what, and the pile's top-left tile. */
    finds: { id: string; x: number; y: number }[];
    /** What is in the box in the family tent, by id. */
    stash: Record<string, number>;
    /** The people whose numbers are in her phone, and whether the contact book is open. */
    contacts: string[];
    contactsOpen: boolean;
    /** A stretch of time passes (the screen fades slowly out and in): what it was for, read once. */
    passage: "read" | undefined;
    /** Salma climbing out of a neighbour's rubble with the keyboard: where she is in it. */
    salma: "emerge" | "walk" | "talk" | "leave" | undefined;
    /** Salma hands over the keyboard: read once. */
    keyboardHandoff: boolean;
    /** Her old laptop has come out from under the rubble. */
    laptopFound: boolean;
    /** Mazen has looked at her laptop and told her what it needs. */
    laptopChecked: boolean;
    /** She has been in through her own front door. */
    enteredHome: boolean;
    /** Sami has taken her laptop on: the computer-building arc has begun. */
    buildArc: boolean;
    parts: string[];
    pages: Page[];
    answer: Pick | undefined;
}

export const createState = (): StoryState => ({
    phase: "tent",
    errand: "ask",
    kettleHandoff: undefined,
    batteryHandoff: undefined,
    phoneHandoff: undefined,
    phoneReceiving: false,
    hearts: {},
    chatDay: {},
    heartPop: undefined,
    heartsShown: false,
    eventsDone: [],
    skills: [],
    items: {},
    phone: { state: "none", charge: 100 },
    coins: 0,
    cash: 0,
    cashShown: false,
    lowSaid: false,
    flatSaid: false,
    stamina: STAMINA_START,
    fatigue: 0,
    fainted: undefined,
    seen: { tiredness: "worn", wear: "none" },
    beat: undefined,
    breadHandoff: undefined,
    eating: undefined,
    aidOpen: false,
    aidDay: 0,
    aidServed: false,
    aidDelivered: false,
    supperDay: 0,
    bedStage: undefined,
    cardboardTaken: [],
    cardboardHandoff: undefined,
    pencilHandoff: undefined,
    mapStowAsked: false,
    notice: undefined,
    mapStowed: false,
    pencilOwed: false,
    gained: [],
    held: [],
    offering: [],
    giveHandoff: undefined,
    keptEver: false,
    panel: undefined,
    copy: undefined,
    mapOpen: false,
    here: "camp",
    cursor: "camp",
    unlocked: ["start"],
    fatherEntering: false,
    fatherIn: false,
    pamphletOpen: false,
    bookOpen: false,
    duskSaid: false,
    bedtime: false,
    darkLine: 0,
    newspaperWith: undefined,
    marked: false,
    trip: undefined,
    cleared: 0,
    homeFound: false,
    finds: [],
    stash: {},
    contacts: [],
    contactsOpen: false,
    passage: undefined,
    salma: undefined,
    keyboardHandoff: false,
    laptopFound: false,
    laptopChecked: false,
    enteredHome: false,
    buildArc: false,
    parts: [],
    pages: [],
    answer: undefined
});
