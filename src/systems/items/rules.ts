// What Nour has (docs/systems/items-trade.md): items by id with counts, each unit either in her hands or kept in her bag. The bag holds five
// things until she makes a rucksack; her hands hold a few more, shown overlapped. Nothing in either is ever lost.
import type { StoryState } from "../../story/state.ts";

/** How many things the bag holds, and how many her hands can hold at once. A rucksack, later, raises the first. */
export const BAG_SLOTS = 5;
export const HAND_SLOTS = 5;
/** Things too big to keep in a bag: she carries them until she can set them down. */
export const HAND_ONLY: ReadonlySet<string> = new Set(["food-bag"]);

/** All she has of an item, in her hands and in her bag. */
export const count = (s: StoryState, id: string): number => s.items[id] ?? 0;
/** How many of an item are in her hands, and how many are kept in the bag. */
export const heldCount = (s: StoryState, id: string): number => s.held.filter((h) => h === id).length;
export const kept = (s: StoryState, id: string): number => count(s, id) - heldCount(s, id);
/** Things kept in the bag, and room left in it and in her hands. */
export const bagUsed = (s: StoryState): number => Object.values(s.items).reduce((a, n) => a + n, 0) - s.held.length;
export const bagSpace = (s: StoryState): number => BAG_SLOTS - bagUsed(s);
export const handSpace = (s: StoryState): number => HAND_SLOTS - s.held.length;

const bump = (s: StoryState, id: string, n: number): void => {
    s.items = { ...s.items, [id]: count(s, id) + n };
};

/**
 * She is given something that goes into her bag if there is room, else into her hands; it is not given at all (and false is returned) if
 * neither has room. A thing too big for the bag goes into her hands.
 */
export const add = (s: StoryState, id: string, n = 1): boolean => {
    let all = true;
    for (let i = 0; i < n; i += 1) {
        if (!HAND_ONLY.has(id) && bagSpace(s) > 0) {
            bump(s, id, 1);
            s.gained = [...s.gained, id];
        } else if (handSpace(s) > 0) {
            bump(s, id, 1);
            s.held = [...s.held, id];
        } else all = false;
    }
    return all;
};

/** She picks something up: it is in her hands until she keeps it. False if her hands are full. */
export const pickUp = (s: StoryState, id: string): boolean => {
    if (handSpace(s) <= 0) return false;
    bump(s, id, 1);
    s.held = [...s.held, id];
    return true;
};

/** Takes `n` of an item if she has them, from her hands first; false (and nothing taken) if not. */
export const take = (s: StoryState, id: string, n = 1): boolean => {
    if (count(s, id) < n) return false;
    let inHand = Math.min(n, heldCount(s, id));
    s.held = s.held.filter((h) => h !== id || inHand-- <= 0);
    s.items = { ...s.items, [id]: count(s, id) - n };
    return true;
};

/** She keeps what she holds: each thing goes into the bag while there is room. Says how many went in and whether any had to stay. */
export const keep = (s: StoryState): { kept: number; stayed: number } => {
    let space = bagSpace(s);
    let done = 0;
    const staying: string[] = [];
    for (const id of s.held) {
        if (!HAND_ONLY.has(id) && space > 0) {
            space -= 1;
            done += 1;
            s.gained = [...s.gained, id];
            s.keptEver = true;
        } else staying.push(id);
    }
    s.held = staying;
    return { kept: done, stayed: staying.length };
};

/** Takes one thing out of the bag into her hands, if she has it there and her hands have room. */
export const takeOut = (s: StoryState, id: string): boolean => {
    if (kept(s, id) <= 0 || handSpace(s) <= 0) return false;
    s.held = [...s.held, id];
    return true;
};

/** Puts one thing she holds into the bag, if it can be kept and there is room. */
export const putAway = (s: StoryState, id: string): boolean => {
    if (heldCount(s, id) <= 0 || HAND_ONLY.has(id) || bagSpace(s) <= 0) return false;
    const at = s.held.indexOf(id);
    s.held = s.held.filter((_, i) => i !== at);
    s.gained = [...s.gained, id];
    s.keptEver = true;
    return true;
};

/** The scrap in the bag, copper and tin together. */
export const scrap = (s: StoryState): number => count(s, "copper-scrap") + count(s, "tin-scrap");
