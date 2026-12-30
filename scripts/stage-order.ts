// The story order of a chapter's stages, read from the stage table of its stages.md (docs/story/chapters/<chapter>/stages.md). It imports
// nothing, so the docs check (`scripts/docs.mjs`, under plain Node) and the dev-only debug panel (its `view.ts`) read the table the
// same way.

/**
 * The stage table is the first table whose header's first cell is `Stage` (a header starts a table: no table row above it, and the
 * `|---|` separator below); it ends at the first line that is not a table row. Each row's
 * first cell names the stage in backticks, and the rows run in the order the story does. Stages named in the same row fall at the same
 * point and share a place. Only the first cell is read, so a column added to the table changes nothing, and a stage named anywhere else
 * in the file is not in the order. Lines inside a fenced code block are not read, so an example table there is not the stage table: a
 * fence is three or more ` or ~ after at most three spaces (a ` fence's info string holds no `), closed by the same mark at least as long. A cell is split at every `|`, so a stage name cannot hold an escaped pipe (`\|`).
 */
export function stageOrder(markdown: string): ReadonlyMap<string, number> {
    return stageTable(markdown).order;
}

/** What the stage table holds, for the docs check: the order, whether there is a stage table at all, and any stage named in more than one row. */
export interface StageTable {
    readonly order: ReadonlyMap<string, number>;
    /** False when no row starting with a pipe (`| Stage | ... |`) heads a table. */
    readonly found: boolean;
    /** Stages named in more than one row (the order keeps the first). */
    readonly duplicates: readonly string[];
}

export function stageTable(markdown: string): StageTable {
    const order = new Map<string, number>();
    const duplicates = new Set<string>();
    // A table row starts with a pipe; the closing pipe may be left off (`| Stage` still reads).
    const cellsOf = (line: string): string[] | undefined => {
        const text = line.trim();
        if (!text.startsWith("|")) return undefined;
        const cells = text.split("|").slice(1);
        if (cells.length > 1 && cells[cells.length - 1].trim() === "") cells.pop();
        return cells;
    };
    // A line inside a fence (and the fence itself) reads as a blank line: it is not a header and it ends a table. A fence closes only on the
    // same mark (` or ~), at least as long as the one that opened it.
    let fence: { mark: string; length: number } | undefined;
    const lines = markdown.split("\n").map((line) => {
        const [, run, info = ""] = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line) ?? [];
        if (!fence) {
            if (!run || (run[0] === "`" && info.includes("`"))) return line;
            fence = { mark: run[0], length: run.length };
            return "";
        }
        if (run && run[0] === fence.mark && run.length >= fence.length && !info.trim()) fence = undefined;
        return "";
    });
    // The header starts a table: the line before it is not a table row, and the line after it is the `|---|` separator.
    const separator = /^\|(\s*:?-+:?\s*\|)*\s*:?-+:?\s*\|?$/;
    const start = lines.findIndex(
        (line, i) => cellsOf(line)?.[0].trim() === "Stage" && !cellsOf(lines[i - 1] ?? "") && separator.test((lines[i + 1] ?? "").trim())
    );
    if (start < 0) return { order, found: false, duplicates: [] };
    let row = 0;
    for (const line of lines.slice(start + 2)) {
        const cells = cellsOf(line);
        if (!cells) break;
        const names = [...new Set([...cells[0].matchAll(/`([^`]+)`/g)].map((m) => m[1]))];
        if (!names.length) continue;
        for (const name of names) {
            if (order.has(name)) duplicates.add(name);
            else order.set(name, row);
        }
        row++;
    }
    return { order, found: true, duplicates: [...duplicates] };
}
