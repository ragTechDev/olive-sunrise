// Checks the design docs and builds their index.
//   node scripts/docs.mjs check   ids unique, statuses valid, links resolve, index current
//   node scripts/docs.mjs index   rewrites the index in docs/README.md
// Needs no dependencies. Items are the Markdown files under docs/ that start with a `---` header.
import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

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
    items.push({ ...h, title, rel });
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

// A character that is built or shipped has its folders in the code: `src/npcs/<name>/` and `src/content/npcs/<name>/` (Nour, the player, is `src/player/`).
const SRC = resolve(import.meta.dirname, "..", "src");
const BUILT = ["built", "shipped"];
for (const it of items) {
    if (it.type !== "character" || !BUILT.includes(it.status) || !it.rel.startsWith("characters/")) continue;
    const name = it.rel.replace(/^characters\//, "").replace(/\.md$/, "");
    if (name === "README") continue;
    const needs = name === "nour" ? ["player"] : [`npcs/${name}`, `content/npcs/${name}`];
    for (const dir of needs)
        if (!existsSync(join(SRC, dir))) problems.push(`${it.rel}: status is ${it.status} but src/${dir}/ does not exist`);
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
    for (const type of ORDER) {
        const rows = items.filter((i) => i.type === type).sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
        if (!rows.length) continue;
        out.push(`### ${LABEL[type] ?? type}`, "", "| Id | Title | Status |", "|---|---|---|");
        for (const r of rows) out.push(`| ${r.id} | [${r.title.replace(/\|/g, "/")}](${r.rel}) | ${r.status} |`);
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
