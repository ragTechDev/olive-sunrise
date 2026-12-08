import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { applyTheme, contrast, theme, themeVariables } from "../src/theme.ts";
import {
    createDialogueHint,
    createQuestCycle,
    heartOf,
    createNoteTimer,
    dialogueView,
    noteText,
    staminaView,
    formatTime,
    phoneView,
    purseView
} from "../src/ui/view.ts";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const cssFiles = readdirSync(new URL("../src/ui", import.meta.url))
    .filter((f) => f.endsWith(".css"))
    .map((f) => `src/ui/${f}`)
    .concat("src/page.css");

const light = (hex) => {
    const n = Number.parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

test("two fonts, both served from this repository and not from Google: Macondo for the words, VT323 for the labels on the map", () => {
    assert.match(theme.font, /^"Macondo",/);
    assert.match(theme.fontLabel, /^"VT323",.*monospace$/);
    assert.match(read("src/main.ts"), /@fontsource\/macondo\/latin-400\.css/);
    assert.match(read("src/main.ts"), /@fontsource\/vt323\/latin-400\.css/);
    assert.match(read("package.json"), /"@fontsource\/vt323"/);
    for (const file of ["index.html", "src/main.ts", "src/page.css", ...cssFiles])
        assert.doesNotMatch(read(file), /fonts\.(googleapis|gstatic)\.com/, `${file} does not call Google`);
    assert.match(read("package.json"), /"@fontsource\/macondo"/);
});

test("the dialogue box is cream paper with a dark brown ink", () => {
    const [pr, pg, pb] = light(theme.paper);
    assert.ok(pr >= pg && pg >= pb, "warm: red over green over blue");
    assert.ok(pr > 220 && pg > 210 && pb > 170, "light");
    const [ir, ig, ib] = light(theme.ink);
    assert.ok(ir > ib && ir < 90 && ig < 70 && ib < 50, "dark and brown");
    const css = read("src/ui/DialogueBox.css");
    assert.match(read("src/ui/paper.css"), /fill:\s*var\(--paper\)/, "the sheet is the theme's paper");
    assert.match(read("src/ui/DialogueBox.ts"), /createPaper/);
    assert.match(css, /color:\s*var\(--ink\)/);
    assert.match(css, /font:[^;]*var\(--font\)/);
});

test("every pairing of text and background reads: 7 to 1 for body text, 4.5 to 1 for the accents", () => {
    assert.ok(contrast(theme.ink, theme.paper) >= 7, "ink on paper");
    assert.ok(contrast(theme.inkAccent, theme.paper) >= 4.5, "the speaker's name on paper");
    const over = (dark) =>
        "#" +
        [1, 3, 5]
            .map((i) =>
                Math.round(0.86 * parseInt(theme.paper.slice(i, i + 2), 16) + 0.14 * parseInt(dark.slice(i, i + 2), 16))
                    .toString(16)
                    .padStart(2, "0")
            )
            .join("");
    assert.ok(contrast(theme.ink, over("#000000")) >= 7, "ink on the translucent paper, over the darkest picture");
    assert.ok(contrast(theme.pageInk, theme.page) >= 7, "the line under the game");
    assert.equal(contrast("#000000", "#ffffff").toFixed(1), "21.0");
});

test("no component has a colour or a font of its own: they all read the theme", () => {
    const names = new Set(Object.keys(themeVariables()));
    for (const file of cssFiles) {
        const css = read(file).replace(/\/\*[\s\S]*?\*\//g, "");
        assert.doesNotMatch(css, /#[0-9a-fA-F]{3,8}\b/, `${file} has a hex colour`);
        assert.doesNotMatch(css, /\brgba?\(/, `${file} has an rgb colour`);
        assert.doesNotMatch(css, /font-family|ui-monospace|system-ui|sans-serif/, `${file} names its own font`);
        // `--scale` is set by the page's zoom, and `--u` is a pixel of a label, worked out from it by the stylesheet that uses it.
        const own = new Set(["--scale", ...[...css.matchAll(/(--u):/g)].map((m) => m[1])]);
        for (const [, name] of css.matchAll(/var\((--[a-z-]+)/g))
            assert.ok(names.has(name) || own.has(name), `${file} uses ${name}, which the theme does not set`);
    }
});

test("applyTheme sets every variable on the page, and another theme restyles it", () => {
    const set = new Map();
    const root = { style: { setProperty: (name, value) => set.set(name, value) } };
    applyTheme(root);
    assert.deepEqual([...set.keys()].sort(), Object.keys(themeVariables()).sort());
    assert.equal(set.get("--paper"), theme.paper);
    applyTheme(root, { ...theme, paper: "#ffffff", font: "monospace" });
    assert.equal(set.get("--paper"), "#ffffff");
    assert.equal(set.get("--font"), "monospace");
});

const story = (over = {}) => ({
    phase: "tea",
    parts: [],
    dialogue: { active: false, line: undefined, shown: "", complete: false, choice: 0 },
    pages: [],
    relationships: [],
    quest: "",
    ...over
});

test("the dialogue box shows the speaker and the words typed so far, and the answers only when the line is done", () => {
    assert.equal(dialogueView(story()).active, false);
    const line = { speaker: "salma", text: "I have a keyboard.", choices: [{ label: "Warm" }, { label: "Teach" }] };
    const typing = dialogueView(story({ dialogue: { active: true, line, shown: "I have", complete: false, choice: 0 } }));
    assert.deepEqual(
        [typing.active, typing.speaker, typing.name, typing.text, typing.choices.length],
        [true, "salma", "Salma", "I have", 0]
    );
    const done = dialogueView(story({ dialogue: { active: true, line, shown: line.text, complete: true, choice: 1 } }));
    assert.deepEqual(done.choices, [
        { label: "Warm", on: false },
        { label: "Teach", on: true }
    ]);
    const plain = dialogueView(
        story({ dialogue: { active: true, line: { speaker: "Nour", text: "Tea." }, shown: "Tea.", complete: true, choice: 0 } })
    );
    assert.deepEqual(plain.choices, []);
});

test("a notebook page shows for seven seconds after it is added, then waits for the next", () => {
    const timer = createNoteTimer();
    assert.equal(timer.visible(0, 0), false, "no page, nothing to show");
    assert.equal(timer.visible(1, 1000), true);
    assert.equal(timer.visible(1, 7900), true);
    assert.equal(timer.visible(1, 8100), false, "gone after seven seconds");
    assert.equal(timer.visible(2, 20000), true, "a new page shows again");
    assert.equal(noteText("Chapter 4."), "Notebook. Chapter 4.");
});

test("the page sets no rule on bare paragraphs, so the words in the boxes stay left-aligned", () => {
    const page = read("src/page.css");
    assert.doesNotMatch(page, /^p \{/m, "a bare p rule would reach every paragraph in the dialogue box");
    assert.match(read("src/ui/DialogueBox.css"), /\.dialogue-box \{[^}]*text-align: left/);
});

test("the first three dialogue boxes say which key to press, and later ones do not", () => {
    const hints = createDialogueHint(3);
    const talking = (line) => ({ dialogue: { active: true, line } });
    const lines = [1, 2, 3, 4].map((n) => ({ speaker: "Nour", text: `line ${n}` }));
    assert.equal(hints.text({ dialogue: { active: false } }, false), "");
    assert.equal(hints.text(talking(lines[0]), false), "Press Space");
    assert.equal(hints.text(talking(lines[0]), false), "Press Space", "the same box keeps its hint while it is up");
    assert.equal(hints.text(talking(lines[1]), true), "Press A", "touch screens say A");
    assert.match(hints.text(talking({ speaker: "Salma", text: "?", choices: [{ label: "Yes" }] }), false), /Up or down.*Space/);
    assert.equal(hints.text(talking(lines[3]), false), "", "the fourth box has none");
});

test("the quest line flashes the mission, then after a few seconds how to do it, and back", () => {
    const cycle = createQuestCycle(5);
    const story = (quest, hint) => ({ quest, hint });
    const first = cycle.pick(story("Ask around.", "Press Space."), 1000);
    assert.equal(first.text, "Ask around.");
    assert.equal(cycle.pick(story("Ask around.", "Press Space."), 5900).text, "Ask around.");
    const second = cycle.pick(story("Ask around.", "Press Space."), 6100);
    assert.equal(second.text, "Press Space.");
    assert.notEqual(second.flash, first.flash, "it flashes on the swap");
    assert.equal(cycle.pick(story("Ask around.", "Press Space."), 11100).text, "Ask around.");
    // A new quest starts again with the mission; no hint means the mission only.
    assert.equal(cycle.pick(story("Take the kettle.", "Walk to Yousef."), 12000).text, "Take the kettle.");
    assert.equal(cycle.pick(story("Find parts.", ""), 40000).text, "Find parts.");
});

test("beside each neighbour's portrait the hearts begin as one empty heart and grow, five at most; the family have none", () => {
    const story = (points) => ({
        relationships: points === undefined ? [] : [{ id: "yousef", name: "Yousef", points, hearts: Math.floor(points / 3) }]
    });
    assert.deepEqual(heartOf(story(), "yousef"), { slots: 1, full: 0 }, "one empty heart at the first conversation");
    assert.deepEqual(heartOf(story(1), "yousef"), { slots: 1, full: 1 / 3 }, "a first chat: a third of the heart");
    assert.deepEqual(heartOf(story(2), "yousef"), { slots: 1, full: 2 / 3 }, "two thirds full");
    assert.deepEqual(heartOf(story(3), "yousef"), { slots: 2, full: 1 }, "a favour fills one, and a new empty one is added");
    assert.deepEqual(heartOf(story(10.5), "yousef"), { slots: 4, full: 3.5 });
    assert.deepEqual(heartOf(story(15), "yousef"), { slots: 5, full: 5 }, "five at most");
    assert.deepEqual(heartOf(story(80), "yousef"), { slots: 5, full: 5 });
    assert.deepEqual(heartOf(story(3), "maryam"), { slots: 1, full: 0 }, "a neighbour she has done nothing for");
    for (const family of ["mother", "father", "sister", "lina", "nour", ""]) assert.equal(heartOf(story(3), family), undefined);
});

test("the olives wait for the first meal, then show how full she is", () => {
    assert.equal(staminaView({ staminaShown: false, stamina: 4, maxStamina: 10 }).visible, false);
    const view = staminaView({ staminaShown: true, stamina: 7, maxStamina: 10 });
    assert.deepEqual([view.visible, view.full, view.total], [true, 7, 10]);
    assert.match(view.summary, /7 of 10/);
});

test("the phone shows the time as numbers, the battery and the coins, and goes quiet when flat", () => {
    assert.equal(formatTime(6), "06:00");
    assert.equal(formatTime(12.5), "12:30");
    assert.equal(formatTime(18.75), "18:45");
    assert.equal(formatTime(24), "23:59", "never past the end of the day");
    const phone = (state, charge, coins = 3) => phoneView({ phoneState: state, phoneCharge: charge, coins, clock: { hour: 9.5 } });
    assert.equal(phone("none", 100).visible, false, "not hers yet");
    assert.equal(phone("station", 40).visible, false, "on the shelf, so not in her hand");
    const held = phone("held", 64.4);
    assert.deepEqual([held.visible, held.time, held.battery, held.coins, held.flat], [true, "09:30", 64, 3, false]);
    const flat = phone("held", 0);
    assert.deepEqual([flat.time, flat.coins, flat.flat], ["--:--", undefined, true]);
    assert.match(flat.summary, /flat/);
});

test("the purse shows from the first notes and counts them", () => {
    assert.equal(purseView({ cashShown: false, cash: 0 }).visible, false);
    const one = purseView({ cashShown: true, cash: 1 });
    assert.deepEqual([one.visible, one.cash], [true, 1]);
    assert.match(one.summary, /1 note\./);
    assert.match(purseView({ cashShown: true, cash: 3 }).summary, /3 notes/);
});

test("the phone's date is a day number and a season, not a calendar date", async () => {
    const { dateText } = await import("../src/ui/view.ts");
    assert.equal(dateText(1), "Day 1 Spring");
    assert.equal(dateText(5), "Day 5 Spring");
    assert.equal(dateText(29), "Day 1 Summer");
});

test("a phone shows the floating stick unless the arrows were chosen, and the choice is kept", async () => {
    const { getControls, setControls } = await import("../src/ui/controls.ts");
    const data = new Map();
    const store = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, String(v)) };
    assert.equal(getControls(store), "stick", "the stick is the default");
    setControls("pad", store);
    assert.equal(getControls(store), "pad");
    setControls("stick", store);
    assert.equal(getControls(store), "stick");
    data.set("olive-controls", "junk");
    assert.equal(getControls(store), "stick", "anything unknown is the stick");
    assert.equal(getControls(undefined), "stick", "with no storage it is still the stick");
});
