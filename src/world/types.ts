import type { Direction, Game } from "@ragtechdev/pixel-engine";
import type { TileMap } from "@ragtechdev/pixel-sprites";
import type { PersonDef } from "../npcs/index.ts";
import type { PlaceId } from "../places/index.ts";
import type { Story } from "../story/index.ts";

export interface View {
    readonly width: number;
    readonly height: number;
}

export type Ctx = CanvasRenderingContext2D;

export interface World {
    readonly game: Game<Ctx>;
    readonly story: Story;
    /** The map as it is now: the room Nour is in. The camp's changes as rubble is cleared, and the heap by the wall grows. */
    readonly map: () => TileMap;
    /** Draws the camp's ground in every moment of the tide now, while the game loads, so nothing waits for it while it plays. */
    readonly holdCamp: () => void;
    readonly warmCamp: () => void;
    /** Whether the camp's ground is all made (it is, unless `warmCamp` has begun it and it is not done). */
    readonly campReady: () => boolean;
    /** The game as text to keep, or undefined if this is not a quiet moment (mid-sentence, mid-fade, mid-hand-over). */
    readonly save: () => string | undefined;
    /** What to do when she chooses to start a new game. */
    readonly onNewGame: (run: () => void) => void;
    /** Puts the game back as saved text says; false, with nothing changed, if it is not a save of this version. */
    readonly load: (text: string) => boolean;
    /** Which world Nour is in: the camp, the old house, the family tent or the blue tent. */
    readonly place: () => PlaceId;
    /** Whether A has something to do where she stands: someone, a door, a pile, the kettle. The touch button shows only then. */
    readonly canAct: () => boolean;
    /** Where that thing is on the picture, as a fraction of its width and height from the top-left (the touch button floats there). */
    readonly actAt: () => { readonly x: number; readonly y: number } | undefined;
    /** Tells the game where the map icon is on the screen (fractions of the picture, to its centre), for the map to fly to. */
    readonly setMapIconAt: (at: () => { readonly x: number; readonly y: number } | undefined) => void;
    /** Whether the screen is fading between one place and another. */
    readonly transitioning: () => boolean;
    /** Whether the hero's feet fit on a tile right now. */
    readonly canEnter: (tx: number, ty: number) => boolean;
    /** Where the people in the room are, in pixels (their tile's top-left corner), by id. */
    readonly people: () => readonly { readonly id: string; readonly x: number; readonly y: number; readonly facing: Direction }[];
    /** Gives the game a finer canvas (a pixel for each on-screen pixel, `scale` of them to a canvas pixel) for the opening pan to glide on. */
    readonly setOverlay: (canvas: HTMLCanvasElement | undefined, scale: number) => void;
    /** Gives the picture another size, for a window that changed: the game goes on where it was. */
    readonly resize: (view: View) => void;
    /** Where the hero is, in pixels and in tiles (the tile their feet are on). */
    readonly hero: { readonly x: number; readonly y: number; readonly tx: number; readonly ty: number; readonly facing: Direction };
}

/** A person in the world: where they stand now (pixels), and what they are doing. */
export interface Mob {
    readonly def: PersonDef;
    x: number;
    y: number;
    facing: Direction;
    moving: boolean;
    /** Seconds a wanderer stands before the first walk. */
    wait: number;
    /** Which of their lines comes next, and which set of lines that count belongs to (it starts again when the set changes). */
    next: number;
    talkKey: string;
    /** In the middle of a talk: they stand and look at Nour. */
    talking: boolean;
    /** Where their schedule has put them ("x,y" in tiles), so it is done once, and undone when the rule ends. */
    placed?: string;
    /** Gone home to their tent for the night: not drawn, not in the way, not to be talked to, until the morning. */
    home: boolean;
}
