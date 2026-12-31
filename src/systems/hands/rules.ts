// What Nour holds and what she keeps (docs/systems/items-trade.md): a thing she picks up is in her hands; B (or E) keeps it in her pockets, which
// hold five things. The pockets panel (I, or a tap on the row of things at the top left) lets her take things out again. A neighbour she hands things to
// is given everything in her hands. Nothing is ever lost: full pockets leave things in her hands.
import * as ruinTextEn from "../../chapters/ch1/opening/ruin/text.ts";
import { BAG_SLOTS, HAND_SLOTS, bagSpace, handSpace, keep, kept, pickUp, putAway, take, takeOut } from "../items/rules.ts";
import type { StoryContext } from "../../story/context.ts";
import { words } from "../../i18n/index.ts";

const ruinText = words(ruinTextEn);

/** One thing in the panel: what it is, and whether it is in her hands (shown after the kept ones). */
export interface Unit {
    readonly id: string;
    readonly held: boolean;
    /** In the box in the tent (listed only while the box is open). */
    readonly boxed?: boolean;
}

/** How many things the box in the family tent holds. */
export const STASH_SLOTS = 12;

export function handsStep({ s, dialogue, say }: StoryContext, taken?: () => void) {
    const stashed = () => Object.values(s.stash).reduce((a, n) => a + n, 0);
    /** What she holds that can go in the box (the family's bag is for her mother). */
    const boxable = () => s.held.filter((id) => id !== "food-bag");
    /** What the panel lists: the things kept in her pockets, then the things in her hands. */
    const units = (): Unit[] => {
        const out: Unit[] = [];
        for (const id of Object.keys(s.items))
            for (let i = 0; i < s.items[id]! - s.held.filter((h) => h === id).length; i += 1) out.push({ id, held: false });
        for (const id of s.held) out.push({ id, held: true });
        if (s.panel?.box)
            for (const id of Object.keys(s.stash)) for (let i = 0; i < s.stash[id]!; i += 1) out.push({ id, held: false, boxed: true });
        return out;
    };
    const clamp = () => {
        if (s.panel) s.panel = { ...s.panel, cursor: Math.max(0, Math.min(s.panel.cursor, units().length - 1)) };
    };
    return {
        units,
        /** She keeps what she holds. A mark over her head if her pockets were too full for all of it. */
        keepHeld() {
            if (s.panel || dialogue.active || s.held.length === 0) return;
            const { stayed } = keep(s);
            // Her pockets are full: she tells herself, in her own box.
            if (stayed > 0 && s.held.some((id) => id !== "food-bag")) say(ruinText.POCKETS_FULL);
        },
        /** The box in the family tent opens like the pockets panel, with a third row: she moves things between the box, her pockets and her hands. */
        useBox() {
            if (dialogue.active || s.panel) return;
            s.panel = { cursor: 0, box: true };
        },
        /** Her family sees her hands full and her pockets full too: they say where to put it. True if they did. */
        stashHint(who: string): boolean {
            const lines = ruinText.STASH_HINTS[who];
            if (dialogue.active || !lines || boxable().length === 0 || bagSpace(s) > 0) return false;
            say(lines);
            return true;
        },
        /** She tries to lie down with her arms full: she says why not, and what to do. True if she did. */
        cannotSleep(): boolean {
            if (dialogue.active || s.held.length === 0) return false;
            say(s.held.includes("food-bag") && boxable().length === 0 ? ruinText.CANNOT_SLEEP_BAG : ruinText.CANNOT_SLEEP_HOLDING);
            return true;
        },
        /** The contents of the box, by id. */
        get boxed(): Readonly<Record<string, number>> {
            return s.stash;
        },
        /** The panel opens (or shuts), if she has anything. */
        toggleBag() {
            if (s.panel) return void (s.panel = undefined);
            if (dialogue.active || s.phase === "tent" || units().length === 0) return;
            s.panel = { cursor: 0 };
        },
        movePanel(way: "up" | "down" | "left" | "right") {
            if (!s.panel) return;
            const all = units();
            const here = s.panel.cursor;
            // Rows run pockets, hands, box; each is a run of units. Up and down keep to the same column of the nearest row that has something.
            const rowOf = (u: Unit) => (u.boxed ? 2 : u.held ? 1 : 0);
            const rows = [0, 1, 2].map((r) => all.map((u, i) => (rowOf(u) === r ? i : -1)).filter((i) => i >= 0));
            const mine = all[here] ? rowOf(all[here]!) : 0;
            const column = Math.max(0, rows[mine]!.indexOf(here));
            let to = here;
            if (way === "left") to = here - 1;
            else if (way === "right") to = here + 1;
            else {
                const step = way === "down" ? 1 : -1;
                for (let r = mine + step; r >= 0 && r < 3; r += step) {
                    if (rows[r]!.length === 0) continue;
                    to = rows[r]![Math.min(column, rows[r]!.length - 1)]!;
                    break;
                }
            }
            s.panel = { ...s.panel, cursor: to };
            clamp();
        },
        /** A in the panel: a thing goes to her hands, or back into her pockets; with the box open, to and from the box. */
        choosePanel() {
            if (!s.panel) return;
            const unit = units()[s.panel.cursor];
            if (!unit) return;
            if (unit.boxed) {
                if (handSpace(s) === 0 && bagSpace(s) === 0) return void say(ruinText.POCKETS_FULL);
                if (!pickUp(s, unit.id)) return;
                s.stash = Object.fromEntries(Object.entries({ ...s.stash, [unit.id]: s.stash[unit.id]! - 1 }).filter(([, n]) => n > 0));
            } else if (s.panel.box && unit.id !== "food-bag") {
                if (stashed() >= STASH_SLOTS) return void say(ruinText.STASH_FULL);
                if (unit.held) take(s, unit.id);
                else {
                    takeOut(s, unit.id);
                    take(s, unit.id);
                }
                s.stash = { ...s.stash, [unit.id]: (s.stash[unit.id] ?? 0) + 1 };
            } else if (unit.held) putAway(s, unit.id);
            else takeOut(s, unit.id);
            // The things line up again, so the cursor stays where it is.
            clamp();
        },
        closePanel() {
            s.panel = undefined;
        }
    };
}

export { BAG_SLOTS, HAND_SLOTS, kept };
