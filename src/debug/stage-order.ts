// The story order of a chapter's stages, read from the stage table of its stages.md (docs/story/chapters/<chapter>/stages.md). It imports
// nothing, so `scripts/docs.mjs` uses it too and the docs check and the debug panel read the table the same way.

/**
 * The stage table is the first table whose header's first cell is `Stage`; it ends at the first line that is not a table row. Each row's
 * first cell names the stage in backticks, and the rows run in the order the story does. Stages named in the same row fall at the same
 * point and share a place. Only the first cell is read, so a column added to the table changes nothing, and a stage named anywhere else
 * in the file is not in the order.
 */
export function stageOrder(markdown: string): ReadonlyMap<string, number> {
    const order = new Map<string, number>();
    const cellsOf = (line: string): string[] | undefined => {
        const cells = line.trim().split("|");
        return cells.length >= 3 && cells[0] === "" ? cells.slice(1, -1) : undefined;
    };
    const lines = markdown.split("\n");
    const start = lines.findIndex((line) => cellsOf(line)?.[0].trim() === "Stage");
    if (start < 0) return order;
    let row = 0;
    for (const line of lines.slice(start + 1)) {
        const cells = cellsOf(line);
        if (!cells) break;
        const names = [...cells[0].matchAll(/`([^`]+)`/g)].map((m) => m[1]);
        if (!names.length) continue;
        for (const name of names) if (!order.has(name)) order.set(name, row);
        row++;
    }
    return order;
}
