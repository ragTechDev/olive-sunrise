// Where the shelter's give-out is set up in Tent City, by the humanitarian tent (docs/systems/shelter-aid.md). In tiles. The table is always
// there; Dalia comes to stand behind it and a few neighbours come out of their tents to queue while it is open.
export const AID = {
    /** The folding table, as the map holds it. */
    table: { x: 21, y: 15 },
    /** Where Dalia stands to ladle, and the way she faces (towards the queue). */
    dalia: { x: 21, y: 16, facing: "right" },
    /** Who queues, in order from the table, each facing it. */
    queue: [
        { id: "adam", x: 23, y: 16 },
        { id: "bilal", x: 24, y: 16 },
        { id: "aya", x: 25, y: 16 },
        { id: "basel", x: 26, y: 16 }
    ]
} as const;
