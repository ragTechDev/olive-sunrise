import type { VisibleArea } from "@ragtechdev/pixel-engine";
import * as textEn from "./text.ts";
import { byInput, format, plural } from "../story/tokens.ts";
import * as calendarEn from "../content/calendar.ts";
import type { Story } from "../story/index.ts";
import { STASH_SLOTS } from "../systems/hands/rules.ts";
import * as tradeTextEn from "../systems/trade/text.ts";
import * as settingsTextEn from "../systems/settings/text.ts";
import { nameOf } from "../npcs/index.ts";
import * as relationshipsTextEn from "../systems/relationships/text.ts";
import { FAMILY } from "../systems/relationships/rules.ts";
import { words } from "../i18n/index.ts";
import * as playerTextEn from "../player/text.ts";
import {
    allowedValues,
    controlApplies,
    effectivePick,
    GENDERS,
    LOOK_CONTROLS,
    LOOK_TABS,
    type Gender,
    type LookControlId,
    type LookPick,
    type LookTab,
    type NameProblem
} from "../player/rules.ts";
import { NAME_MAX } from "../player/tuning.ts";

const text = words(textEn);
const calendar = words(calendarEn);
const tradeText = words(tradeTextEn);
const settingsText = words(settingsTextEn);
const relationshipsText = words(relationshipsTextEn);
const playerText = words(playerTextEn);

/** Seconds a new notebook page stays on screen. */
export const PAGE_SECONDS = 7;

/** What the dialogue box shows, worked out from the story with no DOM, so it can be tested and any other renderer could draw it. */
export interface DialogueView {
    readonly active: boolean;
    /** Who is speaking, by person id (`PersonDef.id`); `name` is what the box shows. */
    readonly speaker: string;
    readonly name: string;
    readonly text: string;
    /** The row of hearts beside the speaker's portrait: how many are shown, and how full they are together; undefined when they have none. */
    readonly hearts: HeartRow | undefined;
    /** Only once the line has finished typing. */
    readonly choices: readonly { readonly label: string; readonly on: boolean }[];
}

export function dialogueView(story: Story): DialogueView {
    const { dialogue } = story;
    // Nour's beats are a mark over her head: the box is shut for them.
    if (!dialogue.active || story.nourEmote) return { active: false, speaker: "", name: "", text: "", hearts: undefined, choices: [] };
    const list = dialogue.line?.choices ?? [];
    return {
        active: true,
        speaker: dialogue.line?.speaker ?? "",
        name: nameOf(dialogue.line?.speaker ?? ""),
        text: dialogue.shown,
        hearts: heartOf(story, dialogue.line?.speaker ?? ""),
        choices: dialogue.complete ? list.map((choice, i) => ({ label: choice.label, on: i === dialogue.choice })) : []
    };
}

/**
 * When the notebook shows a page: for a few seconds after one is added, then not until the next. `visible(pages, now)` takes the number
 * of pages and the time in milliseconds.
 */
export function createNoteTimer(seconds = PAGE_SECONDS) {
    let seen = 0;
    let until = 0;
    return {
        visible(pages: number, now: number): boolean {
            if (pages > seen) {
                seen = pages;
                until = now + seconds * 1000;
            }
            return pages > 0 && now <= until;
        }
    };
}

/** The line a notebook page is shown as. */
export const noteText = (text: string): string => `Notebook. ${text}`;

/** How many dialogue boxes carry the line that says which key to press. */
export const HINT_BOXES = 3;

/**
 * The line at the foot of the first few dialogue boxes that says what to press, for a player who has never seen the game. It counts each
 * new line shown, and gives nothing once `boxes` have gone by. `touch` says whether the touch buttons are showing.
 */
export function createDialogueHint(boxes = HINT_BOXES) {
    let seen = 0;
    let last: unknown;
    return {
        text(story: Story, touch: boolean): string {
            const { dialogue } = story;
            if (!dialogue.active) {
                last = undefined;
                return "";
            }
            if (dialogue.line !== last) {
                last = dialogue.line;
                seen += 1;
            }
            if (seen > boxes) return "";
            const choosing = (dialogue.line?.choices?.length ?? 0) > 0;
            return byInput(choosing ? text.PRESS.choose : text.PRESS.next, touch);
        }
    };
}

/** Seconds the quest line shows the mission before it shows how to do it, and the other way round. */
export const QUEST_SECONDS = 5;

/**
 * What the quest line shows at `now` (milliseconds): the mission, then after a few seconds how to do it, and back again, for as long as
 * the quest stands. A new quest starts again with the mission. `flash` changes each time the line swaps, so the box can flash.
 */
export function createQuestCycle(seconds = QUEST_SECONDS) {
    let quest = "";
    let since = 0;
    return {
        pick(story: Story, now: number): { text: string; flash: number } {
            if (story.quest !== quest) {
                quest = story.quest;
                since = now;
            }
            if (story.hint === "") return { text: story.quest, flash: 0 };
            const turn = Math.floor((now - since) / (seconds * 1000));
            return { text: turn % 2 === 0 ? story.quest : story.hint, flash: turn };
        }
    };
}

/** Two points of trust fill a heart, and five hearts is the most. */
const HEART_POINTS = 3;
const HEART_COUNT = 5;
/** The people who have no hearts beside their portrait: the family, and Nour herself. */
const NO_HEART = new Set(FAMILY);

/** The hearts beside a portrait: `slots` of them are shown (one more is added as each fills), and `full` of them are full (a part of a heart while one is filling). */
export interface HeartRow {
    readonly slots: number;
    readonly full: number;
}

/**
 * The row of hearts for a speaker, or undefined for the family. It begins as one empty heart at the first conversation and grows: as each
 * heart fills, another empty one is added after it, up to five. Favours, trades and frequent conversations add the trust that fills them.
 */
export function heartOf(story: Story, speaker: string): HeartRow | undefined {
    if (!speaker || NO_HEART.has(speaker)) return undefined;
    const trust = story.relationships.find((r) => r.id === speaker)?.points ?? 0;
    const full = Math.min(HEART_COUNT, trust / HEART_POINTS);
    return { slots: Math.min(HEART_COUNT, Math.floor(full) + 1), full };
}

/** The time of day as the phone shows it: `06:00` at sunrise, `12:30` at half past noon. */
export function formatTime(hour: number): string {
    const total = Math.min(23 * 60 + 59, Math.max(0, Math.floor(hour * 60)));
    const h = Math.floor(total / 60);
    const m = total % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** The phone panel: the real time, the battery and the coins. It shows while the phone is in Nour's hand. */
export interface PhoneView {
    readonly visible: boolean;
    /** `--:--` when the phone is flat: the light and the shadows still tell the time. */
    readonly time: string;
    /** Charge in percent, whole. */
    readonly battery: number;
    readonly flat: boolean;
    /** The date as a phone shows it, with a season in place of the month: `Day 1 Spring`. */
    readonly date: string;
    /** Coins in the wallet, or undefined while the phone is flat (the wallet is frozen until it is charged). */
    readonly coins: number | undefined;
    /** For a screen reader. */
    readonly summary: string;
}

/** `Day 1 Spring`: the day counts on through the seasons, and the season changes every DAYS_PER_SEASON days. */
export function dateText(day: number): string {
    const index = Math.max(0, day - 1);
    const season = calendar.SEASONS[Math.floor(index / calendar.DAYS_PER_SEASON) % calendar.SEASONS.length]!;
    return format(text.DATE, { day: (index % calendar.DAYS_PER_SEASON) + 1, season });
}

export function phoneView(story: Story): PhoneView {
    const visible = story.phoneState === "held";
    const battery = Math.round(story.phoneCharge);
    const flat = battery <= 0;
    const time = flat ? "--:--" : formatTime(story.clock.hour);
    const coins = flat ? undefined : story.coins;
    return {
        visible,
        time,
        battery,
        flat,
        date: dateText(story.clock.day),
        coins,
        summary: flat ? text.PHONE.flat : format(text.PHONE.summary, { date: dateText(story.clock.day), time, battery, coins: story.coins })
    };
}

/** The purse of paper notes: it shows from the moment she is first given any. */
export interface PurseView {
    readonly visible: boolean;
    readonly cash: number;
    readonly summary: string;
}

export function purseView(story: Story): PurseView {
    return { visible: story.cashShown, cash: story.cash, summary: plural(text.PURSE, story.cash) };
}

/** Her pockets: what Nour keeps, in a row, shown once she has something kept. Bread (to take home) is told apart from scrap and wire. */
export interface BagView {
    readonly visible: boolean;
    readonly things: readonly { readonly id: string; readonly count: number; readonly name: string }[];
    readonly summary: string;
}

export function bagView(story: Story): BagView {
    const things = Object.entries(story.bag)
        .filter(([, count]) => count > 0)
        .map(([id, count]) => ({ id, count, name: tradeText.ITEM_NAMES[id] ?? id }));
    const used = story.bagUsed;
    return {
        visible: things.length > 0,
        things,
        summary: things.length
            ? format(text.POCKETS.summary, {
                  used,
                  size: story.bagSize,
                  things: things.map((t) => format(text.POCKETS.thing, t)).reduce((a, b) => format(text.POCKETS.list, { a, b }))
              })
            : text.POCKETS.empty
    };
}

/** One square of the pockets panel: a thing or an empty frame, and whether the cursor is on it. */
export interface SlotView {
    readonly id: string | undefined;
    readonly name: string;
    readonly cursor: boolean;
}

/** The pockets panel: five squares for her pockets and five for her hands, empty frames where nothing is. */
export interface PanelView {
    readonly open: boolean;
    readonly bag: readonly SlotView[];
    readonly hands: readonly SlotView[];
    /** The box in the tent, while it is open (empty frames where nothing is); no squares at all when it is shut. */
    readonly box: readonly SlotView[];
    /** What the thing under the cursor is, in a sentence or two (empty while the cursor is on nothing). */
    readonly about: string;
}

const NONE: SlotView = { id: undefined, name: "", cursor: false };

export function panelView(story: Story): PanelView {
    const panel = story.panel;
    if (!panel) return { open: false, bag: [], hands: [], box: [], about: "" };
    const bag: SlotView[] = [];
    const hands: SlotView[] = [];
    const box: SlotView[] = [];
    panel.units.forEach((u, i) =>
        (u.boxed ? box : u.held ? hands : bag).push({ id: u.id, name: tradeText.ITEM_NAMES[u.id] ?? u.id, cursor: panel.cursor === i })
    );
    const fill = (slots: SlotView[], n: number) => Array.from({ length: n }, (_, i) => slots[i] ?? NONE);
    const under = panel.units[panel.cursor];
    return {
        open: true,
        bag: fill(bag, story.bagSize),
        hands: fill(hands, story.handSize),
        box: panel.box ? fill(box, STASH_SLOTS) : [],
        about: under ? (tradeText.ITEM_ABOUT[under.id] ?? "") : ""
    };
}

/** The tip about keeping: shown while her hands hold something and she has never kept anything. */
export const keepTipShown = (story: Story): boolean => story.holding && !story.keptEver && !story.busy && !story.panel;

/** The settings sheet: its words and which option the cursor is on. */
export interface SettingsSheetView {
    readonly open: boolean;
    readonly title: string;
    /** The question, while it asks if she is sure. */
    readonly question: string;
    /** Says the game is paused while the sheet is open. */
    readonly note: string;
    readonly options: readonly { readonly label: string; readonly on: boolean }[];
    readonly keys: string;
}

export function settingsView(story: Story): SettingsSheetView {
    const s = story.settings;
    return {
        open: s.open,
        title: settingsText.SETTINGS_TITLE,
        question: s.confirming ? settingsText.SETTINGS_SURE : "",
        note: settingsText.SETTINGS_PAUSED,
        options: s.options.map((label, i) => ({ label, on: i === s.cursor })),
        keys: settingsText.SETTINGS_KEYS
    };
}

/** The contact book: who is in Nour's phone, and what it says. */
export interface ContactsView {
    readonly open: boolean;
    readonly title: string;
    readonly time: string;
    readonly battery: number;
    readonly entries: readonly { readonly name: string; readonly number: string; readonly note: string }[];
    readonly empty: string;
    readonly call: string;
    readonly keys: string;
}

export function contactsView(story: Story): ContactsView {
    const entries = story.contacts.flatMap((id) => (relationshipsText.CONTACT_BOOK[id] ? [relationshipsText.CONTACT_BOOK[id]!] : []));
    const flat = Math.round(story.phoneCharge) <= 0;
    return {
        open: story.contactsOpen,
        title: relationshipsText.CONTACTS_TITLE,
        time: flat ? "--:--" : formatTime(story.clock.hour),
        battery: Math.round(story.phoneCharge),
        entries,
        empty: relationshipsText.CONTACTS_EMPTY,
        call: relationshipsText.CONTACTS_CALL,
        keys: relationshipsText.CONTACTS_KEYS
    };
}

/** What the customization screen is showing: Nour as she is, or someone of the player's own on one of the tabs. */
export interface CustomizeState {
    readonly mode: "nour" | "own";
    readonly tab: LookTab;
    readonly pick: LookPick;
    readonly gender: Gender;
}

/** One row of the customization screen: a control (or the gender), its value and where that is among what it may take now. */
export interface LookControlView {
    readonly id: LookControlId | "gender";
    readonly label: string;
    readonly kind: "step" | "slider";
    /** The value's name. */
    readonly value: string;
    /** The value's id, and where it is among `options`. */
    readonly valueId: string;
    readonly index: number;
    /** What it may take now, in order, by id and name: under a headscarf, the modest range only. */
    readonly options: readonly { readonly id: string; readonly label: string }[];
    /** Only one value is open to it now (long sleeves under a headscarf): shown, but it cannot change. */
    readonly fixed: boolean;
    readonly previous: string;
    readonly next: string;
}

export interface NameFieldView {
    readonly label: string;
    readonly problem: string;
}

/** What the customization screen shows, with no DOM. */
export interface CustomizeView {
    readonly title: string;
    readonly note: string;
    readonly preview: string;
    readonly who: { readonly label: string; readonly nour: string; readonly own: string };
    readonly mode: "nour" | "own";
    /** Said of Nour while she is chosen. */
    readonly nourNote: string;
    readonly tabs: readonly { readonly id: LookTab; readonly label: string; readonly selected: boolean }[];
    /** The rows of the tab shown that change anything now; none while Nour is chosen. */
    readonly rows: readonly LookControlView[];
    /** A line in place of the hair's rows while they are under a headscarf. */
    readonly aside?: string;
    /**
     * The name fields: what each is called and the message beside it when Begin found it cannot be kept ("" when it can). The player's own
     * name is asked for only while they make someone of their own; Nour's is the story's.
     */
    readonly names: {
        readonly name?: NameFieldView;
        readonly camp: NameFieldView;
        readonly note: string;
        readonly max: number;
    };
    readonly confirm: string;
    readonly back: string;
    readonly keys: string;
}

const rowView = (
    id: LookControlId | "gender",
    label: string,
    kind: "step" | "slider",
    options: readonly string[],
    valueId: string,
    names: Readonly<Record<string, string>> | undefined
): LookControlView => {
    const named = options.map((option) => ({ id: option, label: names?.[option] ?? option }));
    const index = Math.max(0, options.indexOf(valueId));
    return {
        id,
        label,
        kind,
        value: named[index]?.label ?? valueId,
        valueId,
        index,
        options: named,
        fixed: options.length < 2,
        previous: format(playerText.PREVIOUS, { row: label }),
        next: format(playerText.NEXT, { row: label })
    };
};

/**
 * Where the customization sheet goes while a phone's on-screen keyboard is open: the part of the window the keyboard leaves (`watchVisibleArea`),
 * in whole CSS pixels, and whether the keyboard is open. With the keyboard closed it is the whole window, so the sheet is laid out as before.
 */
export function keyboardFit(area: VisibleArea): { readonly top: string; readonly height: string; readonly keyboard: boolean } {
    return { top: `${Math.round(area.top)}px`, height: `${Math.round(area.height)}px`, keyboard: area.keyboard };
}

export function customizeView(
    state: CustomizeState,
    touch: boolean,
    problems: { readonly name?: NameProblem; readonly camp?: NameProblem } = {}
): CustomizeView {
    const own = state.mode === "own";
    const problem = (p: NameProblem | undefined) => (p ? format(playerText.NAME_PROBLEMS[p] ?? p, { max: NAME_MAX }) : "");
    const effective = effectivePick(state.pick);
    const covered = effective.scarf === "on";
    const label = (id: LookControlId) => (id === "accessoryColor" && !covered ? playerText.TIE_COLOUR : (playerText.CONTROLS[id] ?? id));
    const controls = LOOK_CONTROLS.filter((c) => c.tab === state.tab && controlApplies(state.pick, c.id)).map((c) =>
        rowView(c.id, label(c.id), c.kind, allowedValues(state.pick, c.id), effective[c.id], playerText.VALUES[c.id])
    );
    const gender = rowView("gender", playerText.GENDER_LABEL, "step", GENDERS, state.gender, playerText.GENDERS);
    return {
        title: playerText.TITLE,
        note: playerText.NOTE,
        preview: playerText.PREVIEW_LABEL,
        who: { label: playerText.WHO_LABEL, nour: playerText.AS_NOUR, own: playerText.AS_OWN },
        mode: state.mode,
        nourNote: playerText.NOUR_NOTE,
        tabs: LOOK_TABS.map((id) => ({ id, label: playerText.TABS[id] ?? id, selected: id === state.tab })),
        rows: own ? (state.tab === "body" ? [gender, ...controls] : controls) : [],
        ...(own && state.tab === "hair" && covered ? { aside: playerText.UNDER_SCARF } : {}),
        names: {
            ...(own ? { name: { label: playerText.NAME_LABEL, problem: problem(problems.name) } } : {}),
            camp: { label: playerText.CAMP_LABEL, problem: problem(problems.camp) },
            note: format(playerText.NAMES_NOTE, { max: NAME_MAX }),
            max: NAME_MAX
        },
        confirm: playerText.CONFIRM,
        back: playerText.BACK,
        keys: byInput(playerText.KEYS, touch)
    };
}
