// The story order of a chapter's stages, read from the stage table of its stages.md (docs/story/chapters/<chapter>/stages.md). It imports
// nothing, so the docs check (`scripts/docs.mjs`, under plain Node) and the dev-only debug panel (its `view.ts`) read the table the
// same way.

/**
 * The stage table is the first table whose header's first cell is `Stage`: a header starts a table (no table row above it) and has a
 * `|---|` separator below it with as many columns. The table ends at the first line that is not a table row. Each row's first cell names
 * the stage in backticks, and the rows run in the order the story does. Stages named in the same row fall at the same point and share a
 * place. Only the first cell is read, so a column added to the table changes nothing, and a stage named anywhere else in the file is not
 * in the order.
 *
 * A row starts with a pipe after at most three spaces; the closing pipe may be left off. Lines inside a fenced code block (three or more
 * ` or ~ after at most three spaces, a ` fence's info string holding no `, closed by the same mark at least as long) are not read, and
 * HTML comments (`<!--` to the next `-->`, on one line or several, any number on a line) are taken out, so an example table in either is
 * not the stage table.
 *
 * It is not a Markdown parser. It does not handle: a table without its leading pipe, an escaped pipe (`\|`, a cell is split at every
 * `|`), tabs as indentation, a comment inside a fence's opening line, other HTML blocks, or tables in lists or block quotes.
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
    // A table row starts with a pipe after at most three spaces; the closing pipe may be left off (`| Stage` still reads).
    const cellsOf = (line: string): string[] | undefined => {
        if (!/^ {0,3}\|/.test(line)) return undefined;
        const cells = line.trim().split("|").slice(1);
        if (cells.length > 1 && cells[cells.length - 1].trim() === "") cells.pop();
        return cells;
    };
    // A line inside a fence (and the fence itself) reads as a blank line: it is not a header and it ends a table. A fence closes only on
    // the same mark (` or ~), at least as long as the one that opened it. Outside a fence, comments are taken out of each line: the rest of
    // the line after a `-->` is read, every whole `<!-- ... -->` is dropped, and an unclosed `<!--` hides the rest of the line and the
    // lines after it until its `-->`. A line that was all comment reads as blank.
    let fence: { mark: string; length: number } | undefined;
    let comment = false;
    const lines = markdown.split("\n").map((raw) => {
        let line = raw;
        if (!fence) {
            if (comment) {
                const end = line.indexOf("-->");
                if (end < 0) return "";
                comment = false;
                line = line.slice(end + 3);
            }
            line = line.replace(/<!--[\s\S]*?-->/g, "");
            const open = line.indexOf("<!--");
            if (open >= 0) {
                comment = true;
                line = line.slice(0, open);
            }
            if (line !== raw && !line.trim()) return "";
        }
        const [, run, info = ""] = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line) ?? [];
        if (!fence) {
            if (!run || (run[0] === "`" && info.includes("`"))) return line;
            fence = { mark: run[0], length: run.length };
            return "";
        }
        if (run && run[0] === fence.mark && run.length >= fence.length && !info.trim()) fence = undefined;
        return "";
    });
    // The header starts a table: the line before it is not a table row, and the line after it is a `|---|` separator with as many columns.
    const isSeparator = (line: string, columns: number) => {
        const cells = cellsOf(line);
        return !!cells && cells.length === columns && cells.every((cell) => /^\s*:?-+:?\s*$/.test(cell));
    };
    const start = lines.findIndex((line, i) => {
        const cells = cellsOf(line);
        return cells?.[0].trim() === "Stage" && !cellsOf(lines[i - 1] ?? "") && isSeparator(lines[i + 1] ?? "", cells.length);
    });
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
