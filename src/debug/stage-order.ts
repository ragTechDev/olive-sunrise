// The story order of a chapter's stages, read from the stage table of its stages.md (docs/story/chapters/<chapter>/stages.md). It imports
// nothing, so `scripts/docs.mjs` uses it too and the docs check and the debug panel read the table the same way.

/**
 * The stage table is the first table whose header's first cell is `Stage`; it ends at the first line that is not a table row. Each row's
 * first cell names the stage in backticks, and the rows run in the order the story does. Stages named in the same row fall at the same
 * point and share a place. Only the first cell is read, so a column added to the table changes nothing, and a stage named anywhere else
 * in the file is not in the order. Lines inside a fenced code block (``` or ~~~) are not read, so an example table there is not the stage
 * table. A cell is split at every `|`, so a stage name cannot hold an escaped pipe (`\|`).
 */
export function stageOrder(markdown: string): ReadonlyMap<string, number> {
    return stageTable(markdown).order;
}

/** What the stage table holds, for the docs check: the order, whether there is a stage table at all, and any stage named in more than one row. */
export interface StageTable {
    readonly order: ReadonlyMap<string, number>;
    /** False when no row with the outer pipes (`| Stage | ... |`) heads a table. */
    readonly found: boolean;
    /** Stages named in more than one row (the order keeps the first). */
    readonly duplicates: readonly string[];
}

export function stageTable(markdown: string): StageTable {
    const order = new Map<string, number>();
    const duplicates = new Set<string>();
    const cellsOf = (line: string): string[] | undefined => {
        const cells = line.trim().split("|");
        return cells.length >= 3 && cells[0] === "" ? cells.slice(1, -1) : undefined;
    };
    // A line inside a fence (and the fence itself) reads as a blank line: it is not a header and it ends a table.
    let fenced = false;
    const lines = markdown.split("\n").map((line) => {
        if (/^\s*(```|~~~)/.test(line)) {
            fenced = !fenced;
            return "";
        }
        return fenced ? "" : line;
    });
    const start = lines.findIndex((line) => cellsOf(line)?.[0].trim() === "Stage");
    if (start < 0) return { order, found: false, duplicates: [] };
    let row = 0;
    for (const line of lines.slice(start + 1)) {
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
