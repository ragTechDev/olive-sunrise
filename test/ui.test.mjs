import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { applyTheme, contrast, theme, themeVariables } from "../src/theme.ts";
import { createDialogueHint, sunView, createQuestCycle, createNoteTimer, dialogueView, noteText, partsView } from "../src/ui/view.ts";
import { PARTS_GOAL } from "../src/story/index.ts";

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
    quest: "",
    ...over
});

test("the dialogue box shows the speaker and the words typed so far, and the answers only when the line is done", () => {
    assert.equal(dialogueView(story()).active, false);
    const line = { speaker: "Salma", text: "I have a keyboard.", choices: [{ label: "Warm" }, { label: "Teach" }] };
    const typing = dialogueView(story({ dialogue: { active: true, line, shown: "I have", complete: false, choice: 0 } }));
    assert.deepEqual([typing.active, typing.speaker, typing.text, typing.choices.length], [true, "Salma", "I have", 0]);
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

test("the parts tracker has a slot for every part, shows only in the parts phase and fills in order", () => {
    assert.equal(partsView(story()).visible, false);
    const view = partsView(story({ phase: "parts", parts: ["keyboard", "battery"] }));
    assert.equal(view.visible, true);
    assert.equal(view.slots.length, PARTS_GOAL);
    assert.deepEqual(
        view.slots.map((s) => s.have),
        [true, true, false, false, false]
    );
    assert.equal(view.summary, `2 of ${PARTS_GOAL}`);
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

test("the sun arc rises in the morning, peaks at midday and sets in the evening, and waits until Nour has set out", () => {
    const at = (hour, phase = "errand", openingTime = undefined) => sunView({ clock: { hour }, phase, openingTime });
    assert.equal(at(6).along, 0);
    assert.equal(at(6).label, "Morning");
    assert.ok(Math.abs(at(12.5).along - 0.5) < 1e-9, "highest at the middle of the day");
    assert.equal(at(12.5).label, "Midday");
    assert.equal(at(16).label, "Afternoon");
    assert.equal(at(19).along, 1);
    assert.equal(at(23).along, 1, "it stays set");
    assert.equal(at(23).label, "Evening");
    assert.equal(at(7, "tent").visible, false, "hidden in the tent scene");
    assert.equal(at(7, "errand", 3).visible, false, "hidden during the opening shot");
    assert.equal(at(7).visible, true);
});
