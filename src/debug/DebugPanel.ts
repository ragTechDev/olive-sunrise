// The dev-only debug panel (docs/systems/debug-panel.md). It reads the game as a save (`world.save()`), changes it with the checked edits in
// `rules.ts`, and loads it back, so the HUD and the scene follow at once. Dev only: `main.ts` imports it behind `import.meta.env.DEV`.
import { BAG_SLOTS } from "../systems/items/rules.ts";
import { DARK, SUNRISE } from "../systems/day-clock/tuning.ts";
import { MAX_HEARTS } from "../systems/relationships/rules.ts";
import { MAX_STAMINA } from "../systems/stamina/tuning.ts";
import { ITEM_NAMES } from "../systems/trade/text.ts";
import { nameOf } from "../npcs/index.ts";
import { el } from "../ui/dom.ts";
import "./DebugPanel.css";
import * as rules from "./rules.ts";
import { ERRANDS, ITEM_IDS, PERSON_IDS, PHASES, PHONE_STATES, type DebugSave, type Edit } from "./rules.ts";
import { groupStages, panelView, stageOrders, type StageGroup } from "./view.ts";

/** Each chapter's stage list (docs/story/chapters/<chapter>/stages.md), whose table gives the stages' story order. */
const STAGE_DOCS = import.meta.glob("../../docs/story/chapters/*/stages.md", { query: "?raw", import: "default", eager: true }) as Record<
    string,
    string
>;

/** What the panel needs of the world and the page. */
export interface DebugHost {
    save(): string | undefined;
    load(text: string): boolean;
}

export interface DebugOptions {
    readonly host: DebugHost;
    /** The stage files, by path, to their text (`import.meta.glob`). */
    readonly stages: Readonly<Record<string, string>>;
    /** Open the panel at once (touch controls start it shut and show a button). */
    readonly open?: boolean;
}

const KEY_NOT_QUIET = "Not a quiet moment (a line is being said, or something is moving). Try again in a second.";

export function mountDebugPanel({ host, stages, open = false }: DebugOptions, root: HTMLElement = document.body): () => void {
    const groups: StageGroup[] = groupStages(Object.keys(stages), stageOrders(STAGE_DOCS));
    const panel = el("aside", "debug-panel", root);
    panel.hidden = !open;
    const toggle = el("button", "debug-toggle", root);
    toggle.type = "button";
    toggle.textContent = "dev";
    toggle.title = "Debug panel (` to open and close)";
    el("kbd", "debug-kbd", toggle).textContent = "`";
    panel.setAttribute("aria-label", "Debug panel");
    const message = el("p", "debug-panel__message");
    message.setAttribute("role", "status");

    // The controls are in tabs, one section each; `page` is the section that `row` adds to.
    const head = el("div", "debug-head", panel);
    const tablist = el("div", "debug-tabs", head);
    tablist.setAttribute("role", "tablist");
    tablist.setAttribute("aria-label", "Debug sections");
    const tabs: { button: HTMLButtonElement; section: HTMLElement }[] = [];
    let page: HTMLElement = panel;
    const show = (index: number, focus = false) => {
        tabs.forEach((t, i) => {
            const on = i === index;
            t.button.setAttribute("aria-selected", String(on));
            t.button.tabIndex = on ? 0 : -1;
            t.section.hidden = !on;
            if (on && focus) t.button.focus();
        });
    };
    const tab = (name: string) => {
        const index = tabs.length;
        const button = el("button", "debug-tab", tablist);
        button.type = "button";
        button.textContent = name;
        button.setAttribute("role", "tab");
        const section = el("section", "debug-panel__section", panel);
        section.setAttribute("role", "tabpanel");
        section.setAttribute("aria-label", name);
        button.addEventListener("click", () => show(index));
        tabs.push({ button, section });
        page = section;
        show(0);
    };
    tablist.addEventListener("keydown", (event) => {
        const now = tabs.findIndex((t) => t.button === document.activeElement);
        const next = { ArrowRight: now + 1, ArrowLeft: now - 1, Home: 0, End: tabs.length - 1 }[event.key];
        if (next === undefined || now < 0) return;
        event.preventDefault();
        show((next + tabs.length) % tabs.length, true);
    });

    const row = (label: string, ...nodes: HTMLElement[]) => {
        const line = el("div", "debug-panel__row", page);
        el("span", "debug-panel__label", line).textContent = label;
        line.append(...nodes);
        return line;
    };
    const select = (options: readonly (readonly [string, string])[]) => {
        const node = el("select", "debug-panel__input");
        for (const [value, text] of options) node.append(new Option(text, value));
        return node;
    };
    const number = (min: number, max: number, step = 1) => {
        const node = el("input", "debug-panel__input debug-panel__number");
        node.type = "number";
        node.min = String(min);
        node.max = String(max);
        node.step = String(step);
        return node;
    };
    const button = (text: string, run: () => void) => {
        const node = el("button", "debug-panel__button");
        node.type = "button";
        node.textContent = text;
        node.addEventListener("click", run);
        return node;
    };
    const say = (text: string, bad = false) => {
        message.textContent = text;
        message.classList.toggle("debug-panel__message--bad", bad);
    };

    /** Takes the save, applies an edit, and loads the result; a refusal says why and leaves the game as it was. */
    const apply = (change: (save: DebugSave) => Edit, done = "Done.") => {
        const text = host.save();
        if (text === undefined) return say(KEY_NOT_QUIET, true);
        const result = change(JSON.parse(text) as DebugSave);
        if (!result.ok) return say(result.message, true);
        if (!host.load(JSON.stringify(result.save))) return say("The game would not load that. Nothing changed.", true);
        say(done);
        sync();
    };

    // Top right, as in a browser's dev tools: a button to close.
    const close = el("button", "debug-close", head);
    close.type = "button";
    close.setAttribute("aria-label", "Close the debug panel");
    close.title = "Close (Esc)";
    close.textContent = "\u00d7";
    close.addEventListener("click", () => open_(false));
    // Along the bottom: the status line, and the shortcuts at the right.
    const foot = el("div", "debug-foot", panel);
    foot.append(message);
    el("span", "debug-hint", foot).textContent = "` toggle · Esc close";

    tab("Stage");
    const chapter = select(groups.map((g) => [g.chapter, g.chapter] as const));
    const stage = select([]);
    /** The stages of the chosen chapter. */
    const fillStages = () => {
        stage.replaceChildren(...(groups.find((g) => g.chapter === chapter.value)?.stages ?? []).map((name) => new Option(name, name)));
    };
    chapter.addEventListener("change", fillStages);
    fillStages();
    row("Chapter", chapter);
    row(
        "Stage",
        stage,
        button("Load", () => {
            const name = `${chapter.value}/${stage.value}`;
            const text = stages[`../dev/stages/${name}.json`];
            if (text === undefined) return say(`No stage "${name}".`, true);
            const ok = host.load(text);
            say(ok ? `Loaded ${name}.` : "That stage is from another save version: run pnpm stages.", !ok);
            sync();
        })
    );

    tab("Story");
    const phase = select(PHASES.map((p) => [p, p] as const));
    row(
        "Phase",
        phase,
        button("Go", () => apply((s) => rules.setPhase(s, phase.value)))
    );
    const errand = select(ERRANDS.map((e) => [e, e] as const));
    row(
        "Errand",
        errand,
        button("Set", () => apply((s) => rules.setErrand(s, errand.value)))
    );
    const map = el("input", "debug-panel__input");
    map.type = "checkbox";
    map.addEventListener("change", () => apply((s) => rules.setMap(s, map.checked)));
    row("Holds the map", map);

    // The clock.
    const hour = el("input", "debug-panel__input");
    hour.type = "range";
    hour.min = String(SUNRISE);
    hour.max = String(DARK);
    hour.step = "0.25";
    const time = el("span", "debug-panel__value");
    hour.addEventListener("input", () => (time.textContent = rules_clock(Number(hour.value))));
    hour.addEventListener("change", () => apply((s) => rules.setHour(s, Number(hour.value))));
    row("Time", hour, time);

    tab("Things");
    const item = select(ITEM_IDS.map((id) => [id, ITEM_NAMES[id] ?? id] as const));
    const qty = number(1, BAG_SLOTS);
    qty.value = "1";
    const pockets = el("span", "debug-panel__value");
    row(
        "Give",
        item,
        qty,
        button("Give", () => apply((s) => rules.grantItem(s, item.value, Number(qty.value)))),
        button("Take all", () => apply((s) => rules.clearItem(s, item.value)))
    );
    row("Pockets", pockets);
    const cash = number(0, rules.MAX_MONEY);
    row(
        "Cash",
        cash,
        button("Set", () => apply((s) => rules.setCash(s, Number(cash.value))))
    );
    const coins = number(0, rules.MAX_MONEY);
    row(
        "Coins",
        coins,
        button("Set", () => apply((s) => rules.setCoins(s, Number(coins.value))))
    );

    tab("People");
    // Everyone in the game: their hearts (0 to the most), and whether their number is in her phone.
    const heartInputs = new Map<string, HTMLInputElement>();
    const boxes = new Map<string, HTMLInputElement>();
    const lines = new Map<string, HTMLElement>();
    const search = el("input", "debug-panel__input debug-search", page);
    search.type = "search";
    search.placeholder = "Search people";
    search.setAttribute("aria-label", "Search people");
    search.addEventListener("input", () => {
        const query = search.value.trim().toLowerCase();
        for (const [id, line] of lines) line.hidden = !(nameOf(id).toLowerCase().includes(query) || id.includes(query));
    });
    const header = el("div", "debug-panel__row debug-people__head", page);
    for (const text of ["Person", "Hearts", "In phone"]) el("span", "debug-panel__label", header).textContent = text;
    const byName = [...PERSON_IDS].sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
    for (const id of byName) {
        const line = el("div", "debug-panel__row debug-people__row", page);
        lines.set(id, line);
        el("span", "debug-panel__label", line).textContent = nameOf(id);
        const hearts = number(0, MAX_HEARTS);
        hearts.addEventListener("change", () => apply((s) => rules.setHearts(s, id, Number(hearts.value))));
        heartInputs.set(id, hearts);
        const box = el("input", "debug-panel__input", line);
        box.type = "checkbox";
        box.setAttribute("aria-label", `${nameOf(id)} is in the phone`);
        box.addEventListener("change", () =>
            apply((s) =>
                rules.setContacts(
                    s,
                    PERSON_IDS.filter((p) => (p === id ? box.checked : boxes.get(p)?.checked === true))
                )
            )
        );
        boxes.set(id, box);
        line.insertBefore(hearts, box);
    }

    tab("Body");
    const stamina = number(0, MAX_STAMINA);
    row(
        "Stamina (olives)",
        stamina,
        button("Set", () => apply((s) => rules.setStamina(s, Number(stamina.value))))
    );
    const phoneState = select(PHONE_STATES.map((p) => [p, p] as const));
    const charge = number(0, 100);
    row(
        "Phone",
        phoneState,
        charge,
        button("Set", () => apply((s) => rules.setPhone(s, { state: phoneState.value, charge: Number(charge.value) })))
    );

    /** Shows the game as it is now, leaving alone the control being used. */
    function sync() {
        if (panel.hidden) return;
        const text = host.save();
        if (text === undefined) return;
        const view = panelView(JSON.parse(text) as DebugSave);
        const put = (node: HTMLInputElement | HTMLSelectElement, value: string) => {
            if (document.activeElement !== node) node.value = value;
        };
        put(phase, view.phase);
        put(errand, view.errand);
        map.checked = view.hasMap;
        put(hour, String(view.hour));
        time.textContent = view.time;
        put(cash, String(view.cash));
        put(coins, String(view.coins));
        put(stamina, String(view.stamina));
        put(phoneState, view.phone.state);
        put(charge, String(view.phone.charge));
        pockets.textContent = view.items.map((i) => `${i.name} x${i.count}`).join(", ") || "empty";
        for (const [id, input] of heartInputs) put(input, String(view.hearts[id] ?? 0));
        for (const [id, box] of boxes) box.checked = view.contacts.includes(id);
    }
    const open_ = (on: boolean) => {
        panel.hidden = !on;
        sync();
    };
    toggle.addEventListener("click", () => open_(Boolean(panel.hidden)));
    // Heard before the game hears it (capture), so Esc shuts the panel without also opening the settings, and the backquote works from inside it.
    const onKey = (event: KeyboardEvent) => {
        if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
        if (event.code === "Escape" && !panel.hidden) {
            event.preventDefault();
            event.stopImmediatePropagation();
            open_(false);
        } else if (event.code === "Backquote") {
            event.preventDefault();
            event.stopImmediatePropagation();
            open_(Boolean(panel.hidden));
        }
    };
    window.addEventListener("keydown", onKey, true);
    // Keys typed into the panel must not walk Nour about.
    panel.addEventListener("keydown", (event) => event.stopPropagation());
    const timer = window.setInterval(sync, 1000);
    sync();
    return () => {
        window.clearInterval(timer);
        window.removeEventListener("keydown", onKey, true);
        panel.remove();
        toggle.remove();
    };
}

const rules_clock = (hour: number) => panelView({ story: { state: {}, day: 1, hour } }).time;
