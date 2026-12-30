// The debug panel's edits (docs/systems/debug-panel.md): each takes a save (the text `world.save()` gives, parsed) and returns the save changed, or
// a message saying why not, with the save as it was. No drawing and no page: it is tested in Node. Dev only: nothing in the game imports this.
import { PEOPLE } from "../npcs/index.ts";
import { BAG_SLOTS } from "../systems/items/rules.ts";
import { DARK, SUNRISE } from "../systems/day-clock/tuning.ts";
import { MAX_HEARTS, POINTS_PER_HEART } from "../systems/relationships/rules.ts";
import { MAX_STAMINA } from "../systems/stamina/tuning.ts";
import { ITEM_NAMES } from "../systems/trade/text.ts";
import type { Errand, PhoneState, Phase } from "../story/types.ts";

/** A save as the game keeps it: only the parts the panel changes are named. */
export interface DebugSave {
    story: { state: Record<string, unknown>; day: number; hour: number };
    [key: string]: unknown;
}

export type Edit = { readonly ok: true; readonly save: DebugSave } | { readonly ok: false; readonly message: string };

/** The phases the panel can jump to. The tent is the scripted opening, which a save never holds, so it is not one. */
export const PHASES: readonly Phase[] = ["errand", "map", "walk", "clearing", "parts"];
export const ERRANDS: readonly Errand[] = ["ask", "kettle", "sami", "battery", "return", "gather"];
export const PHONE_STATES: readonly PhoneState[] = ["none", "held", "station"];
/** The most cash or coins one edit can set. */
export const MAX_MONEY = 999;
export const ITEM_IDS: readonly string[] = Object.keys(ITEM_NAMES);
export const PERSON_IDS: readonly string[] = PEOPLE.map((p) => p.id);

const refuse = (message: string): Edit => ({ ok: false, message });
const copy = (save: DebugSave): DebugSave => JSON.parse(JSON.stringify(save)) as DebugSave;
const whole = (n: number, min: number, max: number): boolean => Number.isInteger(n) && n >= min && n <= max;

/** Changes a copy of the state with `change`, unless it refuses with a message. */
const edit = (save: DebugSave, change: (state: Record<string, any>, draft: DebugSave) => string | undefined): Edit => {
    const draft = copy(save);
    const message = change(draft.story.state, draft);
    return message ? refuse(message) : { ok: true, save: draft };
};

export const setPhase = (save: DebugSave, phase: string): Edit =>
    edit(save, (s) => {
        if (phase === "tent") return "The tent is the scripted opening: it cannot be jumped to. Load a stage, or start a new game.";
        if (!PHASES.includes(phase as Phase)) return `"${phase}" is not a phase. The phases are ${PHASES.join(", ")}.`;
        s.phase = phase;
    });

/** Whether she holds Huda's map: the story reads it from the phase (the errand is over once she has it). */
export const setMap = (save: DebugSave, held: boolean): Edit =>
    edit(save, (s) => {
        const has = s.phase !== "errand";
        if (held && !has) s.phase = "map";
        if (!held && has) return "She holds the map from the end of the errand on. To take it away, jump back to the errand phase.";
    });

export const setErrand = (save: DebugSave, errand: string): Edit =>
    edit(save, (s) => {
        if (!ERRANDS.includes(errand as Errand)) return `"${errand}" is not an errand step. The steps are ${ERRANDS.join(", ")}.`;
        if (s.phase !== "errand") return "The errand is over (she has the map): jump to the errand phase first.";
        s.errand = errand;
    });

export const setHour = (save: DebugSave, hour: number): Edit =>
    edit(save, (_, draft) => {
        if (!Number.isFinite(hour) || hour < SUNRISE || hour > DARK) return `The hour must be from ${SUNRISE} to ${DARK}.`;
        draft.story.hour = hour;
    });

/** Puts `n` more of an item in her pockets (the pockets hold five things in all). */
export const grantItem = (save: DebugSave, id: string, n = 1): Edit =>
    edit(save, (s) => {
        if (!ITEM_IDS.includes(id)) return `"${id}" is not an item.`;
        if (!whole(n, 1, BAG_SLOTS)) return `Give from 1 to ${BAG_SLOTS} at a time.`;
        const items = (s.items ?? {}) as Record<string, number>;
        const held = (s.held ?? []) as string[];
        const used = Object.values(items).reduce((a, b) => a + b, 0) - held.length;
        if (used + n > BAG_SLOTS) return `Her pockets hold ${BAG_SLOTS} things and have ${used}.`;
        s.items = { ...items, [id]: (items[id] ?? 0) + n };
    });

/** Takes an item out of her pockets and hands, all of it. */
export const clearItem = (save: DebugSave, id: string): Edit =>
    edit(save, (s) => {
        if (!ITEM_IDS.includes(id)) return `"${id}" is not an item.`;
        const { [id]: _gone, ...rest } = (s.items ?? {}) as Record<string, number>;
        s.items = rest;
        s.held = ((s.held ?? []) as string[]).filter((h) => h !== id);
    });

export const setCash = (save: DebugSave, cash: number): Edit =>
    edit(save, (s) => {
        if (!whole(cash, 0, MAX_MONEY)) return `Cash must be a whole number from 0 to ${MAX_MONEY}.`;
        s.cash = cash;
        if (cash > 0) s.cashShown = true;
    });

export const setCoins = (save: DebugSave, coins: number): Edit =>
    edit(save, (s) => {
        if (!whole(coins, 0, MAX_MONEY)) return `Coins must be a whole number from 0 to ${MAX_MONEY}.`;
        s.coins = coins;
    });

/** A neighbour's trust, in hearts. */
export const setHearts = (save: DebugSave, who: string, hearts: number): Edit =>
    edit(save, (s) => {
        if (!PERSON_IDS.includes(who)) return `"${who}" is not a person in the game.`;
        if (!whole(hearts, 0, MAX_HEARTS)) return `Hearts must be a whole number from 0 to ${MAX_HEARTS}.`;
        s.hearts = { ...(s.hearts as Record<string, number>), [who]: hearts * POINTS_PER_HEART };
        s.heartsShown = true;
    });

/** Her stamina in percent of full; it also stands her up and ends a meal. */
export const setStamina = (save: DebugSave, percent: number): Edit =>
    edit(save, (s) => {
        if (!whole(percent, 0, MAX_STAMINA)) return `Stamina must be a whole number from 0 to ${MAX_STAMINA}.`;
        s.stamina = percent;
        s.fainted = undefined;
        s.eating = undefined;
    });

export const setPhone = (save: DebugSave, phone: { state: string; charge: number }): Edit =>
    edit(save, (s) => {
        if (!PHONE_STATES.includes(phone.state as PhoneState))
            return `"${phone.state}" is not a phone state. They are ${PHONE_STATES.join(", ")}.`;
        if (!whole(phone.charge, 0, 100)) return "The charge must be a whole number from 0 to 100.";
        s.phone = { state: phone.state, charge: phone.charge };
    });

/** Which people's numbers are in her phone. */
export const setContacts = (save: DebugSave, contacts: readonly string[]): Edit =>
    edit(save, (s) => {
        const stranger = contacts.find((c) => !PERSON_IDS.includes(c));
        if (stranger) return `"${stranger}" is not a person in the game.`;
        s.contacts = [...new Set(contacts)];
    });
