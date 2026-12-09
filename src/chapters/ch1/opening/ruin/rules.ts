// The opening, Fig Lane: finding her house, clearing the rubble about it, the book, Salma's keyboard and her old laptop. See docs/story/chapters/ch1/opening.md.
import { HOUSES, HOME } from "../../../../places/index.ts";
import {
    ARRIVE,
    BOOK_FOUND,
    BOOK_READ,
    BOOK_REALISE,
    CLUES,
    FOUND_HOME,
    HOME_AGAIN,
    HOME_CLEARED,
    KEYBOARD_GOT,
    KETTLE,
    LAPTOP_FIT,
    LAPTOP_FOUND,
    LAPTOP_NEEDS,
    MAZEN_LAPTOP,
    MAZEN_LAPTOP_AGAIN,
    MAZEN_LAPTOP_HOME,
    MAZEN_LAPTOP_POCKET,
    hintBuild,
    QUEST_BUILD,
    QUEST_EXPERT,
    samiLaptop,
    SAMI_LAPTOP_AGAIN,
    SAMI_LAPTOP_POCKET,
    hintExpert,
    LAPTOP_MISSING,
    NOT_HERS,
    QUEST_FIND,
    QUEST_FIT,
    QUEST_ENTER,
    questInside,
    WEDGED,
    HOME_ENTER,
    FIND,
    SALMA,
    SALMA_BYE,
    SALMA_NUMBERS,
    SALMA_REPLY,
    STAMINA_LOW,
    TIRED,
    questClearing
} from "./text.ts";
import { BATTERY_PRICE, RUBBLE_HOURS, READ_HOURS } from "./tuning.ts";
import { SCRAP_DROPS } from "../../../../systems/trade/text.ts";
import { spend, stopsWork } from "../../../../systems/stamina/rules.ts";
import { WORN_OUT } from "../../../../systems/stamina/text.ts";
import { RUBBLE_COST } from "../../../../systems/stamina/tuning.ts";
import { DARK } from "../../../../systems/day-clock/tuning.ts";
import type { StoryContext } from "../../../../story/context.ts";
import { add, count, pickUp, take } from "../../../../systems/items/rules.ts";
import type { Outcome } from "../../../../story/types.ts";

/** The piles heaped against her door: clearing the three opens it. */
export const RUBBLE_GOAL = 3;
/** The heaps of fallen ceiling inside the house: the last one cleared hides her laptop. */
export const HOME_GOAL = 3;
/** The pile (counting every one she has cleared) that the laptop is under. */
export const LAPTOP_AT = RUBBLE_GOAL + HOME_GOAL;
/** The pile the book is under, counting the ones she has cleared. */
export const BOOK_AT = 3;
export const PARTS_GOAL = 5;
/** She says her arms are heavy when she has this many olives left or fewer. */
const STAMINA_LOW_AT = 2;

export function ruinStep({ s, dialogue, say, clock }: StoryContext, gain: (who: string, points: number) => void) {
    let notNextHers = 0;
    /** What happens when the contact book is shut: the goodbye. */
    let after: (() => void) | undefined;
    const closeContacts = () => {
        if (!s.contactsOpen) return;
        s.contactsOpen = false;
        const next = after;
        after = undefined;
        next?.();
    };
    const goodbye = () => say(SALMA_BYE, () => void (s.salma = "leave"));
    /** The keyboard fits the laptop, if she has both (in her pockets or her hands); she says so, or that it is missing. */
    const fit = (saySoon: boolean) => {
        if (!s.laptopFound || s.parts.includes("keyboard")) return;
        if (count(s, "keyboard") === 0) {
            if (saySoon) say(LAPTOP_MISSING);
            return;
        }
        take(s, "keyboard");
        s.parts = [...s.parts, "keyboard"];
        say([...LAPTOP_FIT, ...LAPTOP_NEEDS]);
    };
    return {
        /** Clearing rubble is heavy work: with no strength left she passes out for a moment, worn out she sleeps first, and the pile waits. True when she cannot. */
        tired(): boolean {
            if (dialogue.active || (s.phase !== "clearing" && s.phase !== "parts")) return false;
            const why = stopsWork(s);
            if (!why) return false;
            // Lying where she fell, she says nothing more; worn out, she says so; and with nothing left she passes out (a mark, then she wakes).
            if (why === "faint") say(TIRED);
            else if (why === "worn-out") say(WORN_OUT);
            return true;
        },
        quest: () =>
            s.phase === "clearing"
                ? s.homeFound || s.cleared > 0
                    ? questClearing(s.cleared, RUBBLE_GOAL)
                    : QUEST_FIND
                : s.laptopFound
                  ? s.parts.includes("keyboard")
                      ? s.buildArc
                          ? QUEST_BUILD
                          : QUEST_EXPERT
                      : QUEST_FIT
                  : s.enteredHome
                    ? questInside(s.cleared - RUBBLE_GOAL, HOME_GOAL)
                    : QUEST_ENTER,
        /** What to do next while she has the laptop: show Mazen, then find a battery. Empty until then. */
        hint(touch: boolean): string {
            if (!s.laptopFound || !s.parts.includes("keyboard")) return "";
            return s.buildArc ? hintBuild(BATTERY_PRICE) : hintExpert(touch, s.laptopChecked);
        },
        /** Time passes as she works at a pile: a fraction of its hours (the share of the work done since the last frame). */
        workTime(fraction: number) {
            clock.set(clock.day, Math.min(DARK, clock.hour + RUBBLE_HOURS * fraction));
        },
        /** She shows Mazen her laptop: he looks it over and tells her what it needs. True if that was what the talk was. */
        mazenLaptop(): boolean {
            if (dialogue.active || !s.laptopFound) return false;
            if (count(s, "laptop") === 0) {
                say(MAZEN_LAPTOP_HOME);
                return true;
            }
            if (s.laptopChecked) {
                say(MAZEN_LAPTOP_AGAIN);
                return true;
            }
            // What is in her hands is what she shows him.
            if (!s.held.includes("laptop")) {
                say(MAZEN_LAPTOP_POCKET);
                return true;
            }
            say(MAZEN_LAPTOP, () => {
                s.laptopChecked = true;
                gain("mazen", 1);
            });
            return true;
        },
        /** She shows Sami her laptop: he is the one who knows electronics, and the computer-building arc begins. True if that was the talk. */
        samiLaptop(): boolean {
            if (dialogue.active || !s.laptopFound || !s.parts.includes("keyboard")) return false;
            if (s.buildArc) {
                say(SAMI_LAPTOP_AGAIN);
                return true;
            }
            if (!s.held.includes("laptop")) {
                say(SAMI_LAPTOP_POCKET);
                return true;
            }
            say(samiLaptop(BATTERY_PRICE), () => {
                s.buildArc = true;
                gain("sami", 2);
            });
            return true;
        },
        /** The hero walked into Fig Lane. */
        arrive() {
            if (dialogue.active || s.phase !== "walk") return;
            say(ARRIVE, () => {
                s.phase = "clearing";
            });
        },
        /** She looks at a house: a clue, or, at her own, the moment she knows it. */
        house(index: number) {
            if (dialogue.active) return;
            const house = HOUSES[index];
            if (!house) return;
            if (index === HOME) {
                if (s.homeFound) return void say(s.cleared >= RUBBLE_GOAL ? HOME_CLEARED : HOME_AGAIN);
                return void say(FOUND_HOME, () => {
                    s.homeFound = true;
                });
            }
            const clue = CLUES[house.id];
            if (clue) say(clue);
        },
        /** Can she clear this pile? Hers, yes, whether or not she has worked out which house is hers; the neighbours' are theirs. */
        canClear(mine: boolean): boolean {
            if (dialogue.active) return false;
            if (s.phase !== "clearing" && s.phase !== "parts") return false;
            if (!mine) {
                say(NOT_HERS[notNextHers % NOT_HERS.length]!);
                notNextHers += 1;
                return false;
            }
            return true;
        },
        /** Clearing a neighbour's pile: it takes her strength and nothing else. */
        practise() {
            spend(s, RUBBLE_COST);
        },
        /** Clearing a neighbour's pile is allowed while the clearing is on, and not mid-talk. */
        practicable(): boolean {
            return !dialogue.active && (s.phase === "clearing" || s.phase === "parts");
        },
        /** She tries the pile wedged in the doorway while the ones beside it still stand: it will not shift. True if it was the talk. */
        wedged(): boolean {
            if (dialogue.active || s.cleared >= RUBBLE_GOAL - 1) return false;
            say(WEDGED);
            return true;
        },
        /** The door is clear: she can go in. */
        get doorOpen(): boolean {
            return s.cleared >= RUBBLE_GOAL;
        },
        /** She has walked in at her own front door: the first time, she is alone with what is left of the room. */
        homeEntered() {
            if (s.enteredHome) return;
            s.enteredHome = true;
            say(HOME_ENTER);
        },
        /** The kettle in the ruin was spoken to. */
        kettle() {
            if (!dialogue.active) say(KETTLE);
        },
        /** A pile of her rubble was cleared. */
        rubble(pile: { x: number; y: number }): Outcome {
            if (dialogue.active) return "nothing";
            s.cleared += 1;
            // Digging her way to a door is how she comes to know it is hers.
            if (s.cleared >= RUBBLE_GOAL) s.homeFound = true;
            spend(s, RUBBLE_COST);
            // What the pile gives comes up into her hands, one thing at a time: scrap first, then the book (third pile) or the laptop (last).
            const at = { x: pile.x, y: pile.y };
            // The book comes up alone, with nothing else from the same pile; every other pile gives something.
            const book = s.cleared === BOOK_AT && s.phase === "clearing";
            // The last heap inside hides her laptop, and nothing else.
            const laptop = s.cleared === LAPTOP_AT && !s.laptopFound;
            const drop = book ? "book" : laptop ? "laptop" : (SCRAP_DROPS[s.cleared - 1] ?? "tin-scrap");
            s.finds = [...s.finds, { id: drop, ...at }];
            return "cleared";
        },
        /** The next find to fly up out of the rubble into her hands, once the last is done with: what and from which pile. Read once. */
        takeFind() {
            if (dialogue.active || s.finds.length === 0) return undefined;
            const [next, ...rest] = s.finds;
            s.finds = rest;
            return next;
        },
        /** The book is shut again (A, B or a tap): she reads on, alone, and the hours go by. */
        closeBook() {
            if (!s.bookOpen) return;
            s.bookOpen = false;
            say(BOOK_READ, () => void (s.passage = "read"));
        },
        /** A thing has landed in her hands: she holds it, and says what it is. It is not in her pockets until she keeps it. */
        itemArrived(item: string) {
            // Her hands first, then her pockets; if both are full it goes in the box in the tent, so nothing is ever lost.
            if (!pickUp(s, item) && !add(s, item)) s.stash = { ...s.stash, [item]: (s.stash[item] ?? 0) + 1 };
            if (item === "book") {
                say(BOOK_FOUND, () => void (s.bookOpen = true));
            } else if (item === "keyboard") {
                // Salma stays while they swap numbers and say goodbye; the words about the keyboard are for after she has gone.
                s.phase = "parts";
                say(SALMA_NUMBERS, () => {
                    const open = dialogue.picks[dialogue.picks.length - 1] === "open";
                    if (!s.contacts.includes("salma")) s.contacts = [...s.contacts, "salma"];
                    if (open) {
                        s.contactsOpen = true;
                        after = goodbye;
                    } else goodbye();
                });
            } else if (item === "laptop") {
                s.laptopFound = true;
                if (!s.parts.includes("main board")) s.parts = [...s.parts, "main board"];
                say(LAPTOP_FOUND, () => fit(true));
            } else {
                const lines = FIND[item];
                if (lines) say(lines);
            }
        },
        takePassage() {
            const kind = s.passage;
            s.passage = undefined;
            return kind;
        },
        /** The screen is dark: an hour of reading has gone by, and when it lifts she knows what she wants to do. */
        passed(kind: "read") {
            if (kind !== "read") return;
            clock.set(clock.day, Math.min(DARK, clock.hour + READ_HOURS));
            say(BOOK_REALISE, () => void (s.salma = "emerge"));
        },
        salmaWalks() {
            if (s.salma === "emerge") s.salma = "walk";
        },
        salmaHere() {
            if (s.salma !== "walk" || dialogue.active) return;
            s.salma = "talk";
            gain("salma", 1);
            say(SALMA, () => {
                s.answer = dialogue.picks[dialogue.picks.length - 1] === "teach" ? "teach" : "warm";
                say(SALMA_REPLY[s.answer], () => void (s.keyboardHandoff = true));
            });
        },
        takeKeyboardHandoff() {
            const given = s.keyboardHandoff;
            s.keyboardHandoff = false;
            return given;
        },
        salmaLeft() {
            s.salma = undefined;
            // Alone again: she says what the keyboard is.
            say(KEYBOARD_GOT);
        },
        /** She has the laptop and the keyboard (now, say, out of the box): the keyboard fits. */
        tryFit() {
            fit(false);
        },
        /** The contact book: whose numbers are in her phone, and whether it is open. */
        closeContacts,
        toggleContacts() {
            if (s.contactsOpen) return closeContacts();
            if (dialogue.active || s.contacts.length === 0 || s.phone.state === "none") return;
            s.contactsOpen = true;
        },
        /** Run every frame: when her arms are heavy, she says so once, alone. */
        tick() {
            if (s.stamina >= 5) s.tiredSaid = false;
            if (s.tiredSaid || s.stamina > STAMINA_LOW_AT || dialogue.active || s.salma || s.eating) return;
            if (s.phase !== "clearing" && s.phase !== "parts") return;
            s.tiredSaid = true;
            say(STAMINA_LOW);
        }
    };
}
