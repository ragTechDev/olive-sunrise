// Checks the design docs and builds their index.
//   node scripts/docs.mjs check   ids unique, statuses valid, links resolve, index current
//   node scripts/docs.mjs index   rewrites the index in docs/README.md
// A header may carry `code:`, a comma-separated list of repo paths that build the item (`code: src/systems/stamina/`).
// An item may carry a `## Build status` section of `- [x]` / `- [ ]` lines, one per rule or beat; the index counts them.
// Needs no packages: it imports only the shared stage-table parser `./stage-order.ts`, so it needs Node 22.18 or later (type stripping). Items are the Markdown files under docs/ that start with a `---` header.
import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { stageTable } from "./stage-order.ts";

const DOCS = resolve(import.meta.dirname, "..", "docs");
const STATUSES = ["idea", "candidate", "approved", "specced", "built", "shipped", "cut"];
const TYPES = [
    "character",
    "place",
    "chapter",
    "arc",
    "day",
    "scene",
    "event",
    "scheduled",
    "dialogue-set",
    "quest",
    "system",
    "asset-request",
    "almanac",
    "idea"
];
const START = "<!-- index:start -->";
const END = "<!-- index:end -->";

const walk = (dir) =>
    readdirSync(dir).flatMap((name) => {
        const path = join(dir, name);
        return statSync(path).isDirectory() ? walk(path) : name.endsWith(".md") ? [path] : [];
    });

/** The header between the first two `---` lines, as key/value pairs, or null if there is none. */
const header = (text) => {
    const m = text.match(/^---\n([\s\S]*?)\n---\n/);
    if (!m) return null;
    const fields = {};
    for (const line of m[1].split("\n")) {
        const kv = line.match(/^([\w-]+):\s*(.*)$/);
        if (kv) fields[kv[1]] = kv[2].replace(/^"(.*)"$/, "$1");
    }
    return fields;
};

const isTemplate = (path) => relative(DOCS, path).startsWith("templates") || path.endsWith("_template.md");

const ROOT = resolve(import.meta.dirname, "..");
const files = walk(DOCS);
const items = [];
const problems = [];

for (const path of files) {
    const text = readFileSync(path, "utf8");
    const rel = relative(DOCS, path);

    // links between docs must resolve
    const body = text.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
    for (const m of body.matchAll(/\]\(([^)\s]+)\)/g)) {
        const target = m[1].split("#")[0];
        if (!target || /^(https?:|mailto:)/.test(target)) continue;
        if (!existsSync(resolve(dirname(path), target))) problems.push(`${rel}: broken link ${m[1]}`);
    }

    const h = header(text);
    if (!h || isTemplate(path)) continue;
    if (!h.id) problems.push(`${rel}: header has no id`);
    if (!TYPES.includes(h.type)) problems.push(`${rel}: type "${h.type}" is not one of ${TYPES.join(", ")}`);
    if (!STATUSES.includes(h.status)) problems.push(`${rel}: status "${h.status}" is not one of ${STATUSES.join(", ")}`);
    const title = (text.match(/^# (.+)$/m) ?? [])[1] ?? rel;
    const code = (h.code ?? "")
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean);
    for (const c of code) if (!existsSync(resolve(ROOT, c))) problems.push(`${rel}: code path ${c} does not exist`);
    const section = (text.match(/^## Build status\s*\n([\s\S]*?)(?=^## |(?![\s\S]))/m) ?? [])[1] ?? "";
    const done = (section.match(/^\s*- \[x\]/gim) ?? []).length;
    const left = (section.match(/^\s*- \[ \]/gm) ?? []).length;
    items.push({ ...h, title, rel, code, done, left });
}

const seen = new Map();
for (const it of items) {
    if (!it.id) continue;
    if (seen.has(it.id)) problems.push(`${it.rel}: id ${it.id} is also used by ${seen.get(it.id)}`);
    seen.set(it.id, it.rel);
}
for (const it of items) {
    if (it.chapter && !items.some((o) => o.id === it.chapter && o.type === "chapter"))
        problems.push(`${it.rel}: chapter ${it.chapter} does not exist`);
}

// A character that is built or shipped has its folders in the code: `src/npcs/<name>/` (look, schedule and words) (Nour, the player, is `src/player/`).
const SRC = resolve(import.meta.dirname, "..", "src");
const BUILT = ["built", "shipped"];
for (const it of items) {
    if (it.type !== "character" || !BUILT.includes(it.status) || !it.rel.startsWith("characters/")) continue;
    const name = it.rel.replace(/^characters\//, "").replace(/\.md$/, "");
    if (name === "README") continue;
    const needs = name === "nour" ? ["player"] : [`npcs/${name}`];
    for (const dir of needs)
        if (!existsSync(join(SRC, dir))) problems.push(`${it.rel}: status is ${it.status} but src/${dir}/ does not exist`);
}

// Anything built or shipped says where its code is (characters are found by folder, above).
const NEEDS_CODE = ["arc", "chapter", "day", "scene", "event", "scheduled", "dialogue-set", "quest", "place", "system", "almanac"];
for (const it of items) {
    if (BUILT.includes(it.status) && NEEDS_CODE.includes(it.type) && !it.code.length)
        problems.push(`${it.rel}: status is ${it.status} but the header has no \`code:\``);
    if (BUILT.includes(it.status) && it.left)
        problems.push(`${it.rel}: status is ${it.status} but ${it.left} line(s) in Build status are not done`);
}

// Every ready-made stage in dev/stages/<chapter>/ is listed in that chapter's stage list (docs/story/chapters/<chapter>/stages.md), so a
// writer can find the one for their arc, and every row of the list names a stage that exists. A chapter is checked when it has either.
const STAGES = resolve(ROOT, "dev", "stages");
const CHAPTERS = join(DOCS, "story", "chapters");
const dirsIn = (dir) => (existsSync(dir) ? readdirSync(dir).filter((d) => statSync(join(dir, d)).isDirectory()) : []);
const stageChapters = new Set([...dirsIn(STAGES), ...dirsIn(CHAPTERS).filter((c) => existsSync(join(CHAPTERS, c, "stages.md")))]);
for (const chapter of [...stageChapters].sort()) {
    const doc = `story/chapters/${chapter}/stages.md`;
    const dir = join(STAGES, chapter);
    const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")) : [];
    if (!existsSync(join(DOCS, doc))) {
        if (files.length) problems.push(`docs/${doc}: missing (dev/stages/${chapter}/ has stages, so the chapter needs its stage list)`);
        continue;
    }
    // Read the way the debug panel reads it: a stage counts only in the first cell of a row of the stage table.
    const table = stageTable(readFileSync(join(DOCS, doc), "utf8"));
    if (!table.found) {
        if (files.length) problems.push(`docs/${doc}: no stage table found (a table headed \`| Stage | ... |\`, starting with a pipe)`);
        continue;
    }
    for (const name of table.duplicates) problems.push(`docs/${doc}: stage "${name}" is named in more than one row of the stage table`);
    for (const file of files) {
        const name = file.replace(/\.json$/, "");
        if (!table.order.has(name))
            problems.push(`dev/stages/${chapter}/${file}: stage "${name}" is not in the stage table of docs/${doc}`);
    }
    for (const name of table.order.keys())
        if (!files.includes(`${name}.json`))
            problems.push(`docs/${doc}: stage "${name}" is in the stage table but dev/stages/${chapter}/${name}.json does not exist`);
}

const ORDER = [
    "chapter",
    "arc",
    "day",
    "scene",
    "event",
    "scheduled",
    "dialogue-set",
    "quest",
    "character",
    "place",
    "system",
    "almanac",
    "asset-request",
    "idea"
];
const LABEL = {
    chapter: "Chapters",
    arc: "Arcs",
    day: "Days",
    scene: "Scenes",
    event: "Events",
    scheduled: "Scheduled",
    "dialogue-set": "Dialogue sets",
    quest: "Quests",
    character: "Characters",
    place: "Places",
    system: "Systems",
    almanac: "Almanac entries",
    "asset-request": "Asset requests",
    idea: "Ideas"
};
const index = () => {
    const out = [];
    // What is left to build: designed but not coded, or coded in part.
    const todo = items.filter((i) => i.status === "approved" || i.status === "specced" || i.left);
    if (todo.length) {
        out.push("### To build", "", "Approved or specced but not built, or built in part (see each item's Build status).", "");
        out.push("| Id | Title | Status | Done |", "|---|---|---|---|");
        for (const r of todo.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true })))
            out.push(
                `| ${r.id} | [${r.title.replace(/\|/g, "/")}](${r.rel}) | ${r.status} | ${r.done + r.left ? `${r.done}/${r.done + r.left}` : "–"} |`
            );
        out.push("");
    }
    for (const type of ORDER) {
        const rows = items.filter((i) => i.type === type).sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
        if (!rows.length) continue;
        out.push(`### ${LABEL[type] ?? type}`, "", "| Id | Title | Status | Done |", "|---|---|---|---|");
        for (const r of rows)
            out.push(
                `| ${r.id} | [${r.title.replace(/\|/g, "/")}](${r.rel}) | ${r.status} | ${r.done + r.left ? `${r.done}/${r.done + r.left}` : "–"} |`
            );
        out.push("");
    }
    return out.join("\n");
};

const readme = join(DOCS, "README.md");
const current = readFileSync(readme, "utf8");
const next = current.replace(new RegExp(`${START}[\\s\\S]*?${END}`), `${START}\n\n${index()}${END}`);

if (process.argv[2] === "index") {
    writeFileSync(readme, next);
    console.log(`Index written: ${items.length} items.`);
} else {
    if (next !== current) problems.push("docs/README.md: the index is out of date; run `pnpm docs:index`");
    if (problems.length) {
        console.error(problems.map((p) => `- ${p}`).join("\n"));
        process.exit(1);
    }
    console.log(`Docs OK: ${items.length} items, ${files.length} files.`);
}
