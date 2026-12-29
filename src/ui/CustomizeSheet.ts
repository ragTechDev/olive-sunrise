import { avatarFrame, type AvatarConfig, type Facing } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import {
    confirmChoice,
    DEFAULT_PICK,
    lookOf,
    pickOf,
    setPlayerChoice,
    stepPick,
    type LookPick,
    type LookRowId,
    type NameProblem,
    type PlayerChoice
} from "../player/index.ts";
import { defaultCampName, defaultPlayerName } from "../story/tokens.ts";
import { isTouch } from "../touch.ts";
import { el } from "./dom.ts";
import { createPaper, fitPaper } from "./paper.ts";
import { customizeView, type CustomizeView } from "./view.ts";
import "./paper.css";
import "./CustomizeSheet.css";

/** What opens the customization screen hears back: the choice confirmed (already put in use), or that the player went back. */
export interface CustomizeOptions {
    readonly onConfirm: (choice: PlayerChoice) => void;
    readonly onBack: () => void;
    /** What the screen starts at: a choice made before (its look and names), or the defaults. */
    readonly initial?: PlayerChoice;
    /** Whether to word the hints for a touch screen; the device's own answer when left out. */
    readonly touch?: boolean;
}

export interface CustomizeSheetHandle {
    readonly root: HTMLElement;
    /** Puts the keyboard on the first row. */
    focus(): void;
    /** Takes the screen off the page. */
    destroy(): void;
}

/** The picture is this many pixels square, whatever the look: a wider scarf or skirt does not move her. */
const FRAME = { width: 21, height: 25 } as const;
const FACINGS: readonly Facing[] = ["down", "right"];

const paint = (canvas: HTMLCanvasElement, look: AvatarConfig, facing: Facing) => {
    const raster = avatarFrame(look, facing);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawRaster(ctx, raster, Math.floor((FRAME.width - raster.width) / 2), FRAME.height - raster.height);
};

/**
 * The customization screen (docs/systems/player-choice.md): paper over the page with a picture of Nour that follows the choices, a row
 * for each part of her look (the arrows either side step through its fixed options), her name and the tent city's, and Begin and Back. It
 * holds the pick and the names while the player chooses; Begin checks both names, and only when both can be kept puts the choice in use
 * with `setPlayerChoice` and hands it to `onConfirm`. Otherwise a message shows beside each field that is wrong, and nothing changes.
 * Names are only ever text (`value`, `textContent`). Keys typed here never reach the game.
 */
export function CustomizeSheet(parent: HTMLElement, options: CustomizeOptions): CustomizeSheetHandle {
    let pick: LookPick = options.initial?.look ? pickOf(options.initial.look) : DEFAULT_PICK;
    const touch = options.touch ?? isTouch();
    const root = el("section", "customize", parent);
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    const stopPaper = fitPaper(createPaper(root, 61, { olives: "corners" }), root);
    const body = el("div", "customize__body", root);

    const view0: CustomizeView = customizeView(pick, touch);
    root.setAttribute("aria-label", view0.title);
    el("h2", "customize__title", body).textContent = view0.title;
    el("p", "customize__note", body).textContent = view0.note;

    const figure = el("figure", "customize__preview", body);
    figure.setAttribute("role", "img");
    figure.setAttribute("aria-label", view0.preview);
    const canvases = FACINGS.map(() => {
        const canvas = el("canvas", "customize__figure", figure);
        canvas.width = FRAME.width;
        canvas.height = FRAME.height;
        return canvas;
    });

    const rowsBox = el("div", "customize__rows", body);
    const rows = new Map<
        LookRowId,
        { box: HTMLElement; value: HTMLElement; pips: HTMLElement; prev: HTMLButtonElement; next: HTMLButtonElement }
    >();
    for (const row of view0.rows) {
        const box = el("div", "customize__row", rowsBox);
        box.setAttribute("role", "group");
        box.dataset.row = row.id;
        const label = el("span", "customize__label", box);
        label.id = `customize-${row.id}`;
        label.textContent = row.label;
        box.setAttribute("aria-labelledby", label.id);
        const prev = el("button", "customize__step", box);
        prev.type = "button";
        prev.textContent = "‹";
        prev.setAttribute("aria-label", row.previous);
        const middle = el("span", "customize__middle", box);
        const value = el("output", "customize__value", middle);
        value.setAttribute("aria-live", "polite");
        const pips = el("span", "customize__pips", middle);
        pips.setAttribute("aria-hidden", "true");
        const next = el("button", "customize__step", box);
        next.type = "button";
        next.textContent = "›";
        next.setAttribute("aria-label", row.next);
        prev.addEventListener("click", () => change(row.id, -1));
        next.addEventListener("click", () => change(row.id, 1));
        rows.set(row.id, { box, value, pips, prev, next });
    }

    // The names: plain text fields with their defaults in them, the message for each beside it. The attributes are for a phone's keyboard:
    // a capital at each word, no correcting a name into another word, and the return key moving on.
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
        return { input, message };
    };
    const fields = {
        name: field("name", view0.names.name.label, options.initial?.name ?? defaults.name, false),
        camp: field("camp", view0.names.camp.label, options.initial?.camp ?? defaults.camp, true)
    };
    el("p", "customize__note customize__names-note", namesBox).textContent = view0.names.note;
    let problems: { name?: NameProblem; camp?: NameProblem } = {};
    const typed = () => ({ name: fields.name.input.value, camp: fields.camp.input.value });

    const actions = el("div", "customize__actions", body);
    const back = el("button", "customize__button", actions);
    back.type = "button";
    back.textContent = view0.back;
    const confirm = el("button", "customize__button customize__button--main", actions);
    confirm.type = "button";
    confirm.textContent = view0.confirm;
    el("p", "customize__keys", body).textContent = view0.keys;

    const show = () => {
        const view = customizeView(pick, touch, problems);
        const look = lookOf(pick);
        canvases.forEach((canvas, i) => paint(canvas, look, FACINGS[i]));
        for (const row of view.rows) {
            const parts = rows.get(row.id);
            if (!parts) continue;
            parts.value.textContent = row.value;
            parts.box.classList.toggle("customize__row--idle", !row.applies);
            parts.pips.replaceChildren();
            for (let i = 0; i < row.count; i += 1)
                el("span", i === row.index ? "customize__pip customize__pip--on" : "customize__pip", parts.pips);
        }
    };
    const showProblems = () => {
        const view = customizeView(pick, touch, problems);
        for (const key of ["name", "camp"] as const) {
            const { input, message } = fields[key];
            message.textContent = view.names[key].problem;
            input.setAttribute("aria-invalid", String(Boolean(problems[key])));
            input.closest(".customize__field")?.classList.toggle("customize__field--wrong", Boolean(problems[key]));
        }
    };
    const change = (id: LookRowId, by: number) => {
        pick = stepPick(pick, id, by);
        show();
    };

    const finish = () => {
        const result = confirmChoice(lookOf(pick), typed(), defaults);
        if (!result.ok) {
            problems = result.problems;
            showProblems();
            fields[problems.name ? "name" : "camp"].input.focus();
            return;
        }
        problems = {};
        showProblems();
        setPlayerChoice(result.choice);
        options.onConfirm(result.choice);
    };
    // Once a field has been found wrong, its message follows the typing, so it goes as soon as the name can be kept.
    for (const key of ["name", "camp"] as const)
        fields[key].input.addEventListener("input", () => {
            if (!problems[key]) return;
            const result = confirmChoice(lookOf(pick), typed(), defaults);
            problems = { ...problems, [key]: result.ok ? undefined : result.problems[key] };
            showProblems();
        });
    back.addEventListener("click", () => options.onBack());
    confirm.addEventListener("click", finish);

    // The keyboard: up and down move between the rows, left and right change the row the focus is in, Esc goes back. Every key stops here,
    // so the game behind (which listens on the window) never moves Nour or takes a letter typed into a field.
    const order = [...rows.keys()];
    const rowAt = (node: EventTarget | null): LookRowId | undefined =>
        node instanceof HTMLElement ? (node.closest<HTMLElement>(".customize__row")?.dataset.row as LookRowId | undefined) : undefined;
    const stop = (e: Event) => e.stopPropagation();
    root.addEventListener("keyup", stop);
    root.addEventListener("keydown", (e) => {
        e.stopPropagation();
        const id = rowAt(e.target);
        if (e.target instanceof HTMLInputElement) {
            // In a field the keys are the field's: the arrows move the caret, and return goes on to the next field, then begins.
            if (e.key === "Enter") {
                e.preventDefault();
                if (e.target === fields.name.input) fields.camp.input.focus();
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
        } else if (id && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
            e.preventDefault();
            change(id, e.key === "ArrowLeft" ? -1 : 1);
        } else if (id && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
            e.preventDefault();
            const to = order[order.indexOf(id) + (e.key === "ArrowUp" ? -1 : 1)];
            if (to) rows.get(to)?.next.focus();
            else if (e.key === "ArrowDown") fields.name.input.focus();
        } else if (!id && e.key === "ArrowUp" && (e.target === confirm || e.target === back)) {
            e.preventDefault();
            rows.get(order[order.length - 1])?.next.focus();
        }
    });

    show();
    return {
        root,
        focus: () => rows.get(order[0])?.next.focus(),
        destroy() {
            stopPaper();
            root.remove();
        }
    };
}
