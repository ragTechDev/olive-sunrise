// The dev-only debug panel (docs/systems/debug-panel.md): its checked edits, what it shows, how it changes a running game, and that the build leaves it out.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { createWorld } from "../src/world/index.ts";
import * as rules from "../src/debug/rules.ts";
import { groupStages, stageOrder, stageOrders, panelView, clock } from "../src/debug/view.ts";
import { stageProblems, stageTable } from "../scripts/stage-order.ts";
import { advance } from "./helpers.mjs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const stageText = (name) => read(`dev/stages/ch1/${name}.json`);

/** A game at a quiet moment, and its save as the panel takes it. */
const open = (name = "camp") => {
    const w = createWorld();
    assert.ok(w.load(stageText(name)), "the stage loads");
    advance(w, 120);
    const text = w.save();
    assert.ok(text, "a stage is a quiet moment");
    return { w, save: JSON.parse(text) };
};
/** Applies an edit the way the panel does: save, change, load. */
const apply = (w, change) => {
    const result = change(JSON.parse(w.save()));
    if (result.ok) assert.ok(w.load(JSON.stringify(result.save)));
    return result;
};

test("the stages are grouped by chapter, in the names ?stage= takes", () => {
    const paths = readdirSync(new URL("../dev/stages/ch1", import.meta.url)).map((f) => `../dev/stages/ch1/${f}`);
    const [group, ...rest] = groupStages([...paths, "../dev/stages/ch2/x.json", "../elsewhere/y.json"]);
    assert.equal(group.chapter, "ch1");
    assert.ok(group.stages.includes("huda") && group.stages.includes("fig-lane"));
    assert.deepEqual(
        rest.map((g) => g.chapter),
        ["ch2"]
    );
});

test("the stages run in story order, the order of the rows in the chapter's stages.md", () => {
    const doc = read("docs/story/chapters/ch1/stages.md");
    // The rows of the stage table only (from its `| Stage |` header to the first line that is not a row): every name in a row's first
    // cell, those in one row alphabetically.
    const lines = doc.split("\n");
    const header = lines.findIndex((line) => line.startsWith("| Stage |"));
    const end = lines.findIndex((line, i) => i > header && !line.startsWith("|"));
    const rows = lines
        .slice(header + 2, end < 0 ? undefined : end)
        .flatMap((line) => [...line.split("|")[1].matchAll(/`([^`]+)`/g)].map((m) => m[1]).sort((a, b) => a.localeCompare(b)));
    assert.deepEqual(rows.slice(0, 3), ["camp", "huda", "kettle"], "the table starts where the story does");
    const paths = readdirSync(new URL("../dev/stages/ch1", import.meta.url)).map((f) => `../dev/stages/ch1/${f}`);
    const [group] = groupStages(paths, stageOrders({ "../../docs/story/chapters/ch1/stages.md": doc }));
    assert.deepEqual(
        group.stages,
        rows.filter((name) => group.stages.includes(name))
    );
    assert.ok(group.stages.indexOf("before-book") < group.stages.indexOf("after-salma"));
    assert.ok(group.stages.indexOf("huda") < group.stages.indexOf("copy-map"));
});

test("stages at the same point sort alphabetically, and a stage the order does not name sorts last", () => {
    const doc = [
        "| Stage | Open with | Where | Covers | A new column |",
        "|---|---|---|---|---|",
        "| `zebra` | `?stage=ch9/zebra` | first | x | y |",
        "| `mango`, `apple` | `?stage=ch9/mango` | together | x | y |",
        "| `kiwi` | `?stage=ch9/kiwi` | last named | x | y |"
    ].join("\n");
    assert.deepEqual(
        [...stageOrder(doc)],
        [
            ["zebra", 0],
            ["mango", 1],
            ["apple", 1],
            ["kiwi", 2]
        ]
    );
    const names = ["kiwi", "stray", "apple", "zebra", "mango", "loose"];
    const [group] = groupStages(
        names.map((n) => `../dev/stages/ch9/${n}.json`),
        new Map([["ch9", stageOrder(doc)]])
    );
    assert.deepEqual(group.stages, ["zebra", "apple", "mango", "kiwi", "loose", "stray"]);
    const [plain] = groupStages(names.map((n) => `../dev/stages/ch9/${n}.json`));
    assert.deepEqual(plain.stages, [...names].sort(), "with no order, alphabetically");
});

test("only the stage table counts: a stage named in prose or in another table is not in the order, and the docs check reads it the same way", () => {
    const doc = [
        "A stage such as `prose` named in a sentence.",
        "",
        "| Other | Table |",
        "|---|---|",
        "| `before` | x |",
        "",
        "| Stage | Open with |",
        "|---|---|",
        "| `first` | `?stage=ch9/first` |",
        "| `second` | `?stage=ch9/second` |",
        "",
        "| Stage | Again |",
        "|---|---|",
        "| `later` | x |",
        "",
        "After the table, `after` in prose."
    ].join("\n");
    assert.deepEqual(
        [...stageOrder(doc)],
        [
            ["first", 0],
            ["second", 1]
        ]
    );
    assert.equal(stageOrder("no table, only `prose`").size, 0);
    const files = ["prose", "before", "first", "second", "later", "after"].map((n) => `${n}.json`);
    assert.deepEqual(
        stageProblems({ chapter: "ch9", stageFiles: files, stagesMd: doc }),
        ["prose", "before", "later", "after"].map(
            (n) => `dev/stages/ch9/${n}.json: stage "${n}" is not in the stage table of docs/story/chapters/ch9/stages.md`
        ),
        "the docs check says so of each"
    );
});

test("a stages.md with Windows line ends (CRLF) reads the same, fences and all", () => {
    const doc = [
        "```",
        "| Stage | Example |",
        "|---|---|",
        "| `example` | x |",
        "```",
        "",
        "| Stage | Open with |",
        "|---|---|",
        "| `first` | x |",
        "| `second` | x |"
    ];
    assert.deepEqual([...stageOrder(doc.join("\r\n"))], [...stageOrder(doc.join("\n"))]);
    assert.deepEqual(
        [...stageOrder(doc.join("\r\n"))],
        [
            ["first", 0],
            ["second", 1]
        ]
    );
});

test("a comment block closes on its own line when the line holds -->, as in <!--> and <!--->", () => {
    const table = ["| Stage | Open with |", "|---|---|", "| `first` | x |"];
    for (const opener of ["<!-->", "<!--->"]) assert.deepEqual([...stageOrder([opener, ...table].join("\n"))], [["first", 0]], opener);
});

test("a table in a fenced code block is not the stage table, and a fence ends the stage table", () => {
    const doc = [
        "```md",
        "| Stage | Example |",
        "|---|---|",
        "| `example` | x |",
        "```",
        "",
        "| Stage | Open with |",
        "|---|---|",
        "| `first` | x |",
        "~~~",
        "| `fenced` | x |",
        "~~~",
        "| `after` | x |"
    ].join("\n");
    assert.deepEqual([...stageOrder(doc)], [["first", 0]]);
    assert.equal(stageTable(["```", "| Stage |", "|---|", "| `x` |", "```"].join("\n")).found, false);
});

test("a fence closes only on its own mark, at least as long, and a row may leave off its closing pipe", () => {
    const doc = [
        "~~~~",
        "| Stage |",
        "```",
        "| `hidden` |",
        "~~~",
        "| `still-hidden` |",
        "~~~~",
        "",
        "| Stage | Open with",
        "|---|---",
        "| `first` | x",
        "| `second` | x |"
    ].join("\n");
    assert.deepEqual(
        [...stageOrder(doc)],
        [
            ["first", 0],
            ["second", 1]
        ]
    );
});

test("a fence follows CommonMark: at most three spaces before it, and no backtick in a backtick fence's info string", () => {
    const table = ["| Stage |", "|---|", "| `first` |"];
    assert.deepEqual([...stageOrder(["    ```", ...table].join("\n"))], [["first", 0]], "four spaces is not a fence");
    assert.deepEqual([...stageOrder(["   ```", ...table, "```"].join("\n"))], [], "three spaces is a fence");
    assert.deepEqual([...stageOrder(["```inline``` text", "", ...table].join("\n"))], [["first", 0]], "a backtick in the info string");
    assert.deepEqual([...stageOrder(["~~~ a`b", ...table, "~~~"].join("\n"))], [], "a tilde fence may hold a backtick");
});

test("stage orders are kept by chapter in a Map, so a chapter named like a prototype key is safe", () => {
    const orders = stageOrders({ "../../docs/story/chapters/constructor/stages.md": "| Stage |\n|---|\n| `b` |\n| `a` |" });
    const [group] = groupStages(["../dev/stages/constructor/a.json", "../dev/stages/constructor/b.json"], orders);
    assert.deepEqual(group.stages, ["b", "a"]);
    const [plain] = groupStages(["../dev/stages/toString/b.json", "../dev/stages/toString/a.json"]);
    assert.deepEqual(plain.stages, ["a", "b"]);
});

test("a Stage row inside another table is not the stage table's header, and a header needs its separator", () => {
    const glossary = ["| Term | Meaning |", "|---|---|", "| Stage | a ready-made save |", "| `word` | x |"];
    assert.equal(stageTable(glossary.join("\n")).found, false, "a glossary row that says Stage");
    assert.equal(stageTable(["| Stage |", "| `first` |"].join("\n")).found, false, "no separator below the header");
    const both = [...glossary, "", "| Stage | Open with |", "| :--- | --- |", "| `first` | x |"].join("\n");
    assert.deepEqual([...stageOrder(both)], [["first", 0]]);
});

test("chapters sort by number, ch2 before ch10", () => {
    const groups = groupStages(["ch10", "ch2", "ch1"].map((c) => `../dev/stages/${c}/a.json`));
    assert.deepEqual(
        groups.map((g) => g.chapter),
        ["ch1", "ch2", "ch10"]
    );
});

test("a row indented four spaces is not a row, an HTML comment is skipped, and the separator has the header's columns", () => {
    const table = ["| Stage | Open with |", "|---|---|", "| `first` | x |"];
    assert.deepEqual([...stageOrder(["    | Stage | Open with |", "    |---|---|", "    | `x` | x |"].join("\n"))], []);
    assert.deepEqual([...stageOrder([...table, "    | `indented` | x |", "| `after` | x |"].join("\n"))], [["first", 0]]);
    assert.deepEqual(
        [...stageOrder(["<!--", ...table, "-->", "", "| Stage | B |", "|---|---|", "| `real` | x |"].join("\n"))],
        [["real", 0]]
    );
    assert.deepEqual([...stageOrder(["<!-- a note -->", ...table].join("\n"))], [["first", 0]], "a one-line comment ends there");
    assert.equal(stageTable(["| Stage | Open with |", "|---|", "| `first` | x |"].join("\n")).found, false, "one column short");
    assert.equal(stageTable(["| Stage | Open with |", "|---|---|---|", "| `first` | x |"].join("\n")).found, false, "one column over");
});

test("a comment block is a line starting with <!-- up to the line holding -->, all of it blank; <!-- elsewhere is text", () => {
    const table = ["| Stage | Open with |", "|---|---|"];
    // The line that closes the block is blank too, so a table after the --> on it is not read.
    const closing = [
        "<!--",
        "| Stage | Hidden |",
        "|---|---|",
        "--> | Stage | Open with |",
        "|---|---|",
        "| `hidden` | x |",
        "",
        ...table,
        "| `first` | x |"
    ];
    assert.deepEqual([...stageOrder(closing.join("\n"))], [["first", 0]]);
    // A <!-- in a row or a code span is ordinary text: the row is still a row and opens no block.
    const inRow = [...table, "| `a` | x <!-- not a comment |", "| `b` | `<!--` |", "| `c` | x |"];
    assert.deepEqual(
        [...stageOrder(inRow.join("\n"))],
        [
            ["a", 0],
            ["b", 1],
            ["c", 2]
        ]
    );
    // A line that opens a comment block is never a fence, so it hides no table below it once it closes.
    assert.deepEqual([...stageOrder(["<!-- ``` -->", "", ...table, "| `first` | x |"].join("\n"))], [["first", 0]]);
    assert.deepEqual(
        [...stageOrder(["    <!--", "", ...table, "| `first` | x |"].join("\n"))],
        [["first", 0]],
        "four spaces opens no block"
    );
});

test("the docs check's problems with a chapter's stages", () => {
    const md = (...rows) => ["| Stage | Open with |", "|---|---|", ...rows.map((r) => `| ${r} | x |`)].join("\n");
    const doc = "docs/story/chapters/ch9/stages.md";
    const check = (stageFiles, stagesMd) => stageProblems({ chapter: "ch9", stageFiles, stagesMd });
    assert.deepEqual(check(["a.json"], md("`a`")), [], "every file in the table and every row a file");
    assert.deepEqual(check(["a.json"], null), [`${doc}: missing (dev/stages/ch9/ has stages, so the chapter needs its stage list)`]);
    assert.deepEqual(check(["a.json"], "Only prose, `a`."), [
        `${doc}: no stage table found (a table headed \`| Stage | ... |\`, starting with a pipe)`
    ]);
    assert.deepEqual(check(["a.json", "b.json"], md("`a`")), [`dev/stages/ch9/b.json: stage "b" is not in the stage table of ${doc}`]);
    assert.deepEqual(check(["a.json"], md("`a`", "`a`")), [`${doc}: stage "a" is named in more than one row of the stage table`]);
    assert.deepEqual(check(["a.json"], md("`a`", "`ghost`")), [
        `${doc}: stage "ghost" is in the stage table but dev/stages/ch9/ghost.json does not exist`
    ]);
    assert.deepEqual(check([], null), [], "an empty chapter needs no stages.md");
    assert.deepEqual(check([".gitkeep"], "no table"), [], "nor a table");
    assert.deepEqual(check([], md("`ghost`")), [
        `${doc}: stage "ghost" is in the stage table but dev/stages/ch9/ghost.json does not exist`
    ]);
});

test("the stage table tells of a stage named in two rows, and of no stage table at all", () => {
    const twice = ["| Stage | Open with |", "|---|---|", "| `camp` | x |", "| `huda`, `camp` | x |"].join("\n");
    assert.deepEqual(stageTable(twice), {
        order: new Map([
            ["camp", 0],
            ["huda", 1]
        ]),
        found: true,
        duplicates: ["camp"]
    });
    const pipeless = ["Stage | Open with", "---|---", "`camp` | x"].join("\n");
    assert.equal(stageTable(pipeless).found, false, "a table without the outer pipes is not read");
    assert.equal(stageTable("").found, false);
    const sameRow = ["| Stage |", "|---|", "| `camp`, `camp` |", "| `huda` |"].join("\n");
    assert.deepEqual(stageTable(sameRow).duplicates, [], "a name twice in one row is not in two rows");
    assert.deepEqual(
        [...stageTable(sameRow).order],
        [
            ["camp", 0],
            ["huda", 1]
        ]
    );
});

test("the panel shows the game as it is: phase, errand, map, time, body, phone, pockets, hearts and contacts", () => {
    const { save } = open("camp");
    const view = panelView(save);
    assert.equal(view.phase, save.story.state.phase);
    assert.equal(view.errand, save.story.state.errand);
    assert.equal(view.hasMap, view.phase !== "errand");
    assert.equal(view.stamina, save.story.state.stamina);
    assert.equal(view.phone.state, save.story.state.phone.state);
    assert.equal(clock(6.5), "06:30");
    const later = panelView(open("map").save);
    assert.equal(later.hasMap, true, "a later stage updates what the panel shows");
});

test("an edit changes the running game at once: hearts, stamina, phone, items, cash and coins", () => {
    const { w } = open("camp");
    assert.equal(apply(w, (s) => rules.setStamina(s, 70)).ok, true);
    assert.equal(w.story.stamina, 70);
    assert.equal(apply(w, (s) => rules.setHearts(s, "huda", 3)).ok, true);
    assert.equal(w.story.relationships.find((r) => r.id === "huda")?.hearts, 3);
    assert.equal(apply(w, (s) => rules.setPhone(s, { state: "held", charge: 40 })).ok, true);
    assert.equal(apply(w, (s) => rules.setCoins(s, 12)).ok, true);
    assert.equal(apply(w, (s) => rules.setCash(s, 30)).ok, true);
    assert.equal(apply(w, (s) => rules.grantItem(s, "pencil", 2)).ok, true);
    const view = panelView(JSON.parse(w.save()));
    assert.deepEqual([view.phone.state, view.phone.charge, view.coins, view.cash], ["held", 40, 12, 30]);
    assert.equal(view.items.find((i) => i.id === "pencil")?.count, 2);
    assert.equal(apply(w, (s) => rules.clearItem(s, "pencil")).ok, true);
    assert.equal(panelView(JSON.parse(w.save())).items.length, 0);
});

test("the clock, the phase, the errand step, the map and the contacts can be set", () => {
    const { w } = open("camp");
    assert.equal(apply(w, (s) => rules.setHour(s, 15.5)).ok, true);
    assert.equal(w.story.clock.hour, 15.5);
    assert.equal(apply(w, (s) => rules.setErrand(s, "sami")).ok, true);
    assert.equal(panelView(JSON.parse(w.save())).errand, "sami");
    assert.equal(apply(w, (s) => rules.setMap(s, true)).ok, true);
    assert.equal(w.story.hasMap, true);
    assert.equal(apply(w, (s) => rules.setPhase(s, "clearing")).ok, true);
    assert.equal(w.story.phase, "clearing");
    assert.equal(apply(w, (s) => rules.setContacts(s, ["huda", "sami", "huda"])).ok, true);
    assert.deepEqual(panelView(JSON.parse(w.save())).contacts, ["huda", "sami"]);
});

test("a request the story does not allow is refused with a message, and the game is left as it was", () => {
    const { w, save } = open("camp");
    const before = w.save();
    const refused = [
        (s) => rules.setPhase(s, "tent"),
        (s) => rules.setPhase(s, "nonsense"),
        (s) => rules.setErrand(s, "nonsense"),
        (s) => rules.setHour(s, 3),
        (s) => rules.setHour(s, 23),
        (s) => rules.setHearts(s, "nobody", 1),
        (s) => rules.setHearts(s, "huda", 9),
        (s) => rules.setStamina(s, 101),
        (s) => rules.setStamina(s, 15.5),
        (s) => rules.setPhone(s, { state: "lost", charge: 10 }),
        (s) => rules.setPhone(s, { state: "held", charge: 101 }),
        (s) => rules.setCash(s, -1),
        (s) => rules.setCoins(s, 10000),
        (s) => rules.grantItem(s, "gold", 1),
        (s) => rules.grantItem(s, "pencil", 6),
        (s) => rules.setContacts(s, ["nobody"])
    ];
    for (const change of refused) {
        const result = change(save);
        assert.equal(result.ok, false);
        assert.ok(result.message.length > 0);
    }
    assert.equal(w.save(), before, "nothing was loaded");
    assert.deepEqual(save, JSON.parse(before), "the save that was given is not changed either");
});

test("the errand step is refused once the errand is over, and the pockets only hold five things", () => {
    const { save } = open("map");
    assert.equal(rules.setErrand(save, "sami").ok, false);
    assert.equal(rules.setMap(save, false).ok, false, "the map is not taken back");
    const full = rules.grantItem(save, "bread", 5);
    assert.equal(full.ok, true);
    assert.equal(rules.grantItem(full.save, "pencil", 1).ok, false);
});

test("the panel is dev only: nothing in the game imports it except behind import.meta.env.DEV, and as a dynamic import", () => {
    const main = read("src/main.ts");
    assert.match(main, /if \(import\.meta\.env\.DEV\)\s*void import\("\.\/debug\/DebugPanel\.ts"\)/);
    const walk = (dir) =>
        readdirSync(new URL(`../${dir}`, import.meta.url), { withFileTypes: true }).flatMap((e) =>
            e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]
        );
    for (const file of walk("src").filter((f) => /\.(ts|css)$/.test(f) && !f.startsWith("src/debug/"))) {
        const text = read(file).replace(file === "src/main.ts" ? /void import\("\.\/debug\/DebugPanel\.ts"\)/ : /$^/, "");
        assert.doesNotMatch(text, /debug\//, `${file} does not reach into the debug panel`);
    }
    for (const file of walk("scripts").filter((f) => /\.[cm]?[jt]s$/.test(f)))
        assert.doesNotMatch(read(file), /src\/debug\//, `${file} does not reach into the debug panel`);
});

test("the panel has its own dark look from the theme, and its text keeps its contrast", async () => {
    const { theme, contrast } = await import("../src/theme.ts");
    for (const [ink, ground] of [
        ["devInk", "devBg"],
        ["devInk", "devBar"],
        ["devMuted", "devBg"],
        ["devMuted", "devBar"],
        ["devAccent", "devBg"],
        ["devBad", "devBar"]
    ])
        assert.ok(contrast(theme[ink], theme[ground]) >= 4.5, `${ink} on ${ground}`);
    assert.match(theme.fontMono, /monospace$/);
});

test("Esc and the backquote are heard before the game hears them, so Esc shuts the panel without opening the settings", () => {
    const panel = read("src/debug/DebugPanel.ts");
    assert.match(panel, /addEventListener\("keydown", onKey, true\)/);
    assert.match(panel, /Escape[\s\S]*stopImmediatePropagation/);
    assert.match(panel, /debug-close/);
});
