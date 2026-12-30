import { scrollToShow } from "@ragtechdev/pixel-engine";
import { watchVisibleArea } from "@ragtechdev/pixel-engine/dom";
import { avatarFrame, type AvatarConfig, type Facing } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import {
    confirmChoice,
    DEFAULT_GENDER,
    DEFAULT_PICK,
    GENDERS,
    isNour,
    lookOf,
    NOUR_LOOK,
    pickForGender,
    pickOf,
    setPick,
    setPlayerChoice,
    stepPick,
    type Gender,
    type LookControlId,
    type LookPick,
    type LookTab,
    type NameProblem,
    type PlayerChoice
} from "../player/index.ts";
import { defaultCampName, defaultPlayerName } from "../story/tokens.ts";
import { isTouch } from "../touch.ts";
import { el } from "./dom.ts";
import { createPaper, fitPaper } from "./paper.ts";
import { customizeView, keyboardFit, type CustomizeState, type CustomizeView, type LookControlView } from "./view.ts";
import "./paper.css";
import "./CustomizeSheet.css";

/** What opens the customization screen hears back: the choice confirmed (already put in use), or that the player went back. */
export interface CustomizeOptions {
    readonly onConfirm: (choice: PlayerChoice) => void;
    readonly onBack: () => void;
    /** What the screen starts at: a choice made before (its look, gender and names), or Nour. */
    readonly initial?: PlayerChoice;
    /** Whether to word the hints for a touch screen; the device's own answer when left out. */
    readonly touch?: boolean;
}

export interface CustomizeSheetHandle {
    readonly root: HTMLElement;
    /** Puts the keyboard on the choice of who to play. */
    focus(): void;
    /** Takes the screen off the page. */
    destroy(): void;
}

/** The picture is this many pixels, whatever the look: the longest hair or the widest skirt does not move them. */
const FRAME = { width: 33, height: 26 } as const;
const FACINGS: readonly Facing[] = ["down", "right"];
/** A row with more values than this shows no dots, only the name. */
const MAX_PIPS = 12;
/** CSS pixels kept clear between a field being typed in (with its message) and the sheet's edge, or the on-screen keyboard. */
const REVEAL_MARGIN = 8;

const paint = (canvas: HTMLCanvasElement, look: AvatarConfig, facing: Facing) => {
    const raster = avatarFrame(look, facing);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawRaster(ctx, raster, Math.floor((FRAME.width - raster.width) / 2), FRAME.height - raster.height);
};

const button = (parent: HTMLElement, className: string, text: string): HTMLButtonElement => {
    const b = el("button", className, parent);
    b.type = "button";
    b.textContent = text;
    return b;
};

/**
 * The customization screen (docs/systems/player-choice.md): paper over the page with a picture that follows the choices, the choice of playing Nour
 * or someone of the player's own, and for their own, tabs of rows (arrows to step through a control's values, or a slider for a length), their
 * name (for their own) and the tent city's, and Begin and Back. It holds the pick and the names while the player chooses; Begin checks the names,
 * and only when they can be kept puts the choice in use with `setPlayerChoice` and hands it to `onConfirm`. Otherwise a message shows beside each
 * field that is wrong, and nothing changes. Names are only ever text (`value`, `textContent`). Keys typed here never reach the game.
 */
export function CustomizeSheet(parent: HTMLElement, options: CustomizeOptions): CustomizeSheetHandle {
    const startOwn = !!options.initial && !isNour(options.initial);
    let state: CustomizeState = {
        mode: startOwn ? "own" : "nour",
        tab: "body",
        pick: startOwn ? pickOf(options.initial?.look) : DEFAULT_PICK,
        gender: (startOwn && options.initial?.gender) || DEFAULT_GENDER
    };
    const touch = options.touch ?? isTouch();
    const root = el("section", "customize", parent);
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    // The one place on the pinned page where a touch may scroll (main.ts lets a pan through only inside `[data-scrolls]`).
    root.dataset.scrolls = "";
    const stopPaper = fitPaper(createPaper(root, 61, { olives: "corners" }), root);
    const body = el("div", "customize__body", root);

    const view0: CustomizeView = customizeView(state, touch);
    root.setAttribute("aria-label", view0.title);
    el("h2", "customize__title", body).textContent = view0.title;
    el("p", "customize__note", body).textContent = view0.note;

    const who = el("div", "customize__who", body);
    who.setAttribute("role", "radiogroup");
    who.setAttribute("aria-label", view0.who.label);
    const asNour = button(who, "customize__choice", view0.who.nour);
    const asOwn = button(who, "customize__choice", view0.who.own);
    for (const b of [asNour, asOwn]) b.setAttribute("role", "radio");

    const figure = el("figure", "customize__preview", body);
    figure.setAttribute("role", "img");
    figure.setAttribute("aria-label", view0.preview);
    const canvases = FACINGS.map(() => {
        const canvas = el("canvas", "customize__figure", figure);
        canvas.width = FRAME.width;
        canvas.height = FRAME.height;
        return canvas;
    });

    const panel = el("div", "customize__panel", body);
    const nourNote = el("p", "customize__nour", panel);
    nourNote.textContent = view0.nourNote;
    const tabs = el("div", "customize__tabs", panel);
    tabs.setAttribute("role", "tablist");
    const tabButtons = new Map<LookTab, HTMLButtonElement>();
    for (const tab of view0.tabs) {
        const b = button(tabs, "customize__tab", tab.label);
        b.setAttribute("role", "tab");
        b.id = `customize-tab-${tab.id}`;
        b.dataset.tab = tab.id;
        b.addEventListener("click", () => update({ tab: tab.id }));
        tabButtons.set(tab.id, b);
    }
    const rowsBox = el("div", "customize__rows", panel);
    rowsBox.setAttribute("role", "tabpanel");
    const aside = el("p", "customize__aside", panel);

    // The names: plain text fields with their defaults in them, the message for each beside it. The attributes are for a phone's keyboard: a
    // capital at each word, no correcting a name into another word, and the return key moving on.
    const defaults = { name: defaultPlayerName(), camp: defaultCampName() };
    const namesBox = el("div", "customize__names", body);
    const field = (key: "name" | "camp", label: string, value: string, last: boolean) => {
        const box = el("label", "customize__field", namesBox);
        el("span", "customize__label", box).textContent = label;
        const input = el("input", "customize__input", box);
        input.type = "text";
        input.name = key;
        input.value = value;
        input.maxLength = view0.names.max * 2;
        input.autocomplete = "off";
        input.spellcheck = false;
        input.dir = "auto";
        input.enterKeyHint = last ? "done" : "next";
        input.setAttribute("autocapitalize", "words");
        input.setAttribute("autocorrect", "off");
        const message = el("span", "customize__problem", box);
        message.id = `customize-${key}-problem`;
        message.setAttribute("aria-live", "polite");
        input.setAttribute("aria-describedby", message.id);
        return { box, input, message };
    };
    const fields = {
        name: field(
            "name",
            customizeView({ ...state, mode: "own" }, touch).names.name?.label ?? "",
            options.initial?.name ?? defaults.name,
            false
        ),
        camp: field("camp", view0.names.camp.label, options.initial?.camp ?? defaults.camp, true)
    };
    el("p", "customize__note customize__names-note", namesBox).textContent = view0.names.note;
    let problems: { name?: NameProblem; camp?: NameProblem } = {};
    /** The fields shown now, in order: no name of their own while Nour is chosen. */
    const shownFields = () => (state.mode === "own" ? [fields.name, fields.camp] : [fields.camp]);
    const typed = () => ({ ...(state.mode === "own" ? { name: fields.name.input.value } : {}), camp: fields.camp.input.value });
    const chosen = (): PlayerChoice => (state.mode === "nour" ? { look: NOUR_LOOK } : { look: lookOf(state.pick), gender: state.gender });
    const showNames = () => {
        if (state.mode === "nour") problems = { camp: problems.camp };
        const view = customizeView(state, touch, problems);
        fields.name.box.hidden = !view.names.name;
        for (const key of ["name", "camp"] as const) {
            const { box, input, message } = fields[key];
            message.textContent = view.names[key]?.problem ?? "";
            input.setAttribute("aria-invalid", String(Boolean(problems[key])));
            box.classList.toggle("customize__field--wrong", Boolean(problems[key]));
        }
    };

    // A phone's on-screen keyboard (docs/systems/player-choice.md): the page is pinned, so the browser cannot scroll a field into view. The sheet
    // keeps to the part of the window the keyboard leaves, and scrolls itself so the field being typed in and its message show above it.
    const typing = () =>
        document.activeElement instanceof HTMLInputElement &&
        document.activeElement.type === "text" &&
        root.contains(document.activeElement);
    const reveal = (node: HTMLElement) => {
        const box = node.closest<HTMLElement>(".customize__field") ?? node;
        root.scrollTop = scrollToShow(root.getBoundingClientRect(), box.getBoundingClientRect(), root.scrollTop, REVEAL_MARGIN);
    };
    const stopWatching = watchVisibleArea((area) => {
        const fit = keyboardFit(area);
        root.style.setProperty("--area-top", fit.top);
        root.style.setProperty("--area-height", fit.height);
        root.classList.toggle("customize--keyboard", fit.keyboard);
        if (typing()) reveal(document.activeElement as HTMLElement);
    });
    root.addEventListener("focusin", (e) => {
        if (e.target instanceof HTMLInputElement && e.target.type === "text") reveal(e.target);
    });

    const actions = el("div", "customize__actions", body);
    const back = button(actions, "customize__button", view0.back);
    const confirm = button(actions, "customize__button customize__button--main", view0.confirm);
    el("p", "customize__keys", body).textContent = view0.keys;

    const look = (): AvatarConfig => (state.mode === "nour" ? NOUR_LOOK : lookOf(state.pick));
    const repaint = () => {
        const now = look();
        canvases.forEach((canvas, i) => paint(canvas, now, FACINGS[i]));
    };

    /** Where the keyboard is, as the row and the part of it, so it can be put back after the rows are made again. */
    const focusKey = (): string | undefined => {
        const node = document.activeElement;
        if (!(node instanceof HTMLElement) || !rowsBox.contains(node)) return undefined;
        return `${node.closest<HTMLElement>(".customize__row")?.dataset.row}:${node.dataset.part}`;
    };

    const stepRow = (row: LookControlView, by: number) => {
        if (row.id === "gender") {
            const at = GENDERS.indexOf(state.gender);
            const to = GENDERS[(at + by + GENDERS.length) % GENDERS.length] as Gender;
            update({ gender: to, pick: pickForGender(state.pick, state.gender, to) });
        } else update({ pick: stepPick(state.pick, row.id, by) });
    };

    const makeRow = (row: LookControlView) => {
        const box = el("div", `customize__row customize__row--${row.kind}`, rowsBox);
        box.setAttribute("role", "group");
        box.dataset.row = row.id;
        if (row.fixed) box.classList.add("customize__row--fixed");
        const label = el("span", "customize__label", box);
        label.id = `customize-${row.id}`;
        label.textContent = row.label;
        box.setAttribute("aria-labelledby", label.id);
        if (row.kind === "slider") {
            const middle = el("span", "customize__middle customize__middle--slider", box);
            const slider = el("input", "customize__slider", middle);
            slider.type = "range";
            slider.min = "0";
            slider.max = String(row.options.length - 1);
            slider.step = "1";
            slider.value = String(row.index);
            slider.disabled = row.fixed;
            slider.dataset.part = "main";
            slider.setAttribute("aria-labelledby", label.id);
            slider.setAttribute("aria-valuetext", row.value);
            const value = el("output", "customize__value", middle);
            value.textContent = row.value;
            // While it is dragged, only the picture and the name follow, so the slider under the finger is not made again; on letting go
            // (or each key press) the rows are made again, as a length can show or hide others (no hair when it is shaved).
            const pickAt = () => setPick(state.pick, row.id as LookControlId, row.options[Number(slider.value)]?.id ?? "");
            slider.addEventListener("input", () => {
                state = { ...state, pick: pickAt() };
                const name = row.options[Number(slider.value)]?.label ?? "";
                value.textContent = name;
                slider.setAttribute("aria-valuetext", name);
                repaint();
            });
            slider.addEventListener("change", () => render());
            return;
        }
        const prev = button(box, "customize__step", "‹");
        prev.setAttribute("aria-label", row.previous);
        prev.dataset.part = "prev";
        const middle = el("span", "customize__middle", box);
        const value = el("output", "customize__value", middle);
        value.setAttribute("aria-live", "polite");
        value.textContent = row.value;
        if (row.options.length <= MAX_PIPS) {
            const pips = el("span", "customize__pips", middle);
            pips.setAttribute("aria-hidden", "true");
            row.options.forEach((_, i) => el("span", i === row.index ? "customize__pip customize__pip--on" : "customize__pip", pips));
        }
        const next = button(box, "customize__step", "›");
        next.setAttribute("aria-label", row.next);
        next.dataset.part = "main";
        prev.disabled = next.disabled = row.fixed;
        prev.addEventListener("click", () => stepRow(row, -1));
        next.addEventListener("click", () => stepRow(row, 1));
    };

    const render = () => {
        const view = customizeView(state, touch);
        const own = view.mode === "own";
        asNour.setAttribute("aria-checked", String(!own));
        asOwn.setAttribute("aria-checked", String(own));
        asNour.tabIndex = own ? -1 : 0;
        asOwn.tabIndex = own ? 0 : -1;
        nourNote.hidden = own;
        tabs.hidden = !own;
        for (const tab of view.tabs) {
            const b = tabButtons.get(tab.id);
            if (!b) continue;
            b.setAttribute("aria-selected", String(tab.selected));
            b.tabIndex = tab.selected ? 0 : -1;
            if (tab.selected) rowsBox.setAttribute("aria-labelledby", b.id);
        }
        const keep = focusKey();
        rowsBox.replaceChildren();
        rowsBox.hidden = !own;
        for (const row of view.rows) makeRow(row);
        aside.hidden = !view.aside;
        aside.textContent = view.aside ?? "";
        if (keep) {
            const [row, part] = keep.split(":");
            const box = rowsBox.querySelector<HTMLElement>(`[data-row="${row}"]`);
            (
                box?.querySelector<HTMLElement>(`[data-part="${part}"]:not(:disabled)`) ?? box?.querySelector<HTMLElement>("[data-part]")
            )?.focus();
        }
        showNames();
        repaint();
    };
    const update = (change: Partial<CustomizeState>) => {
        state = { ...state, ...change };
        render();
    };

    asNour.addEventListener("click", () => update({ mode: "nour" }));
    asOwn.addEventListener("click", () => update({ mode: "own" }));

    const finish = () => {
        const result = confirmChoice(chosen(), typed(), defaults);
        if (!result.ok) {
            problems = result.problems;
            showNames();
            const wrong = fields[problems.name ? "name" : "camp"].input;
            wrong.focus();
            reveal(wrong);
            return;
        }
        problems = {};
        showNames();
        setPlayerChoice(result.choice);
        options.onConfirm(result.choice);
    };
    // Once a field has been found wrong, its message follows the typing, so it goes as soon as the name can be kept.
    for (const key of ["name", "camp"] as const)
        fields[key].input.addEventListener("input", () => {
            if (!problems[key]) return;
            const result = confirmChoice(chosen(), typed(), defaults);
            problems = { ...problems, [key]: result.ok ? undefined : result.problems[key] };
            showNames();
        });
    back.addEventListener("click", () => options.onBack());
    confirm.addEventListener("click", finish);
    // Pressing Begin while typing leaves the focus in the field, so the on-screen keyboard stays open (and on the first wrong field, if any).
    confirm.addEventListener("pointerdown", (e) => {
        if (typing()) e.preventDefault();
    });
    confirm.addEventListener("mousedown", (e) => {
        if (typing()) e.preventDefault();
    });

    // The keyboard: left and right change who to play, the tab, or the row the focus is in (a slider moves by itself); up and down go between
    // the rows, the tabs and the buttons; Esc goes back. Every key stops here, so the game behind (which listens on the window) never moves the
    // player or takes a letter typed into a field.
    const rowEls = () => [...rowsBox.querySelectorAll<HTMLElement>(".customize__row")];
    const mainOf = (box: HTMLElement) =>
        box.querySelector<HTMLElement>('[data-part="main"]:not(:disabled)') ?? box.querySelector<HTMLElement>("[data-part]");
    const selectedTab = () => tabButtons.get(state.tab);
    const stop = (e: Event) => e.stopPropagation();
    root.addEventListener("keyup", stop);
    root.addEventListener("keydown", (e) => {
        e.stopPropagation();
        const target = e.target instanceof HTMLElement ? e.target : undefined;
        const box = target?.closest<HTMLElement>(".customize__row");
        const horizontal = e.key === "ArrowLeft" || e.key === "ArrowRight";
        const vertical = e.key === "ArrowUp" || e.key === "ArrowDown";
        const by = e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 1;
        const firstField = shownFields()[0]?.input;
        if (target instanceof HTMLInputElement && target.type === "text") {
            // In a field the keys are the field's: the arrows move the caret, and return goes on to the next field, then begins.
            if (e.key === "Enter") {
                e.preventDefault();
                const list = shownFields().map((f) => f.input);
                const next = list[list.indexOf(target) + 1];
                if (next) next.focus();
                else finish();
            } else if (e.key === "Escape") {
                e.preventDefault();
                options.onBack();
            }
            return;
        }
        if (e.key === "Escape") {
            e.preventDefault();
            options.onBack();
        } else if (target && who.contains(target) && horizontal) {
            e.preventDefault();
            update({ mode: state.mode === "nour" ? "own" : "nour" });
            (state.mode === "own" ? asOwn : asNour).focus();
        } else if (target && tabs.contains(target) && horizontal) {
            e.preventDefault();
            const list = [...tabButtons.keys()];
            update({ tab: list[(list.indexOf(state.tab) + by + list.length) % list.length] });
            selectedTab()?.focus();
        } else if (box && horizontal && target instanceof HTMLButtonElement) {
            e.preventDefault();
            const row = customizeView(state, touch).rows.find((r) => r.id === box.dataset.row);
            if (row && !row.fixed) stepRow(row, by);
        } else if (vertical) {
            const list = rowEls();
            const at = box ? list.indexOf(box) : -1;
            let to: HTMLElement | null | undefined;
            if (box)
                to = at + by >= 0 ? (list[at + by] ? mainOf(list[at + by]) : firstField) : state.mode === "own" ? selectedTab() : asOwn;
            else if (target && who.contains(target) && by > 0) to = state.mode === "own" ? selectedTab() : firstField;
            else if (target && tabs.contains(target)) to = by > 0 ? (list[0] ? mainOf(list[0]) : firstField) : asOwn;
            else if ((target === confirm || target === back) && by < 0) to = shownFields().at(-1)?.input;
            if (to) {
                e.preventDefault();
                to.focus();
            }
        }
    });

    render();
    return {
        root,
        focus: () => (state.mode === "own" ? asOwn : asNour).focus(),
        destroy() {
            stopWatching();
            stopPaper();
            root.remove();
        }
    };
}
