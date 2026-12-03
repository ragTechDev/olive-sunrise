import type { ObjectId, PlacedObject } from "@ragtechdev/pixel-sprites";

export const at = (id: ObjectId, ...spots: [number, number][]): PlacedObject[] => spots.map(([x, y]) => ({ id, x, y }));

/** One kind of thing, with its choices, on each of the given tiles. */
export const put = (id: ObjectId, params: Record<string, string>, ...spots: [number, number][]): PlacedObject[] =>
    spots.map(([x, y]) => ({ id, x, y, params }));
