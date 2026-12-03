/**
 * The inside of a tent, which is the same room for every tent: small, 8 by 6 tiles, because a tent is not big. Bare earth underfoot; the
 * tarp of the walls and roof is drawn over it (the kit's `buildTentWalls`, drawn in game/draw.ts), with a gap in the near wall for the
 * way out. Measurements in pixels.
 */
export const ROOM = { width: 128, height: 96, wall: 28, side: 9, gapFrom: 48, gapTo: 80 } as const;
/** Where Nour appears just inside a tent door, and where she starts the day. */
export const ROOM_ENTRY = { x: 56, y: 74 } as const;
export const TENT_START = { x: 72, y: 64 } as const;
