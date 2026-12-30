// The title scene (docs/systems/title-scene.md): who stands in the gathering and where, how lightly they move, and where the gathering sits in a
// window of any shape. No drawing and no words: `src/render/title.ts` draws it and `src/ui/TitleScreen.ts` puts the sign and the buttons over it.
import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import { TILE_SIZE } from "@ragtechdev/pixel-sprites";
import { TITLE_SPOT } from "../../places/index.ts";
import type { SaveStatus } from "../../saves.ts";
import {
    ANCHOR,
    ANCHOR_WIDE,
    BLINK_EVERY,
    BLINK_SECONDS,
    COLUMN_GAP,
    COLUMN_WIDE,
    ROW_GAP,
    SPACING,
    WAVE_EVERY,
    WAVE_SECONDS,
    WIDE_RATIO
} from "./tuning.ts";

export interface Standing {
    /** A person id (`LOOK_OF`); `nour` is drawn with the look the player chose. */
    readonly id: string;
    /** Where their feet are, in pixels from the middle of the front row's feet: right and down. */
    readonly dx: number;
    readonly dy: number;
}

const row = (ids: readonly string[], dy: number): Standing[] =>
    ids.map((id, i) => ({ id, dx: Math.round((i - (ids.length - 1) / 2) * SPACING), dy }));

/**
 * Who stands together under the sign, back row first so the front row covers it: her family, Huda, Yousef, Amal and Salma, the people Chapter 1
 * is about, with Nour among them in the front row and not in the middle of the picture alone.
 */
export const GATHERING: readonly Standing[] = [
    ...row(["yousef", "father", "mother", "huda", "amal"], -ROW_GAP),
    ...row(["lina", "nour", "sister", "salma"], 0)
];

/** Who waves now and then: the child, Rana (her id is `sister`). */
export const WAVER = "sister";

/** Whether a window this shape puts the sign on the left and the gathering on the right. */
export const isWide = (view: { readonly width: number; readonly height: number }): boolean => view.width / view.height > WIDE_RATIO;

/**
 * Where the middle of the front row's feet is drawn, in pixels of the picture, for a view this size. In a wide window the column of the sign and
 * the buttons and the gathering beside it are centred together, so neither hugs an edge of a phone held sideways or of an ultrawide screen.
 */
export function gatheringAt(view: { readonly width: number; readonly height: number }): { x: number; y: number } {
    if (!isWide(view)) return { x: Math.round(view.width * ANCHOR.x), y: Math.round(view.height * ANCHOR.y) };
    const block = COLUMN_WIDE + COLUMN_GAP + 2 * GATHERING_REACH.half;
    const x = Math.max(0, (view.width - block) / 2) + COLUMN_WIDE + COLUMN_GAP + GATHERING_REACH.half;
    return { x: Math.round(x), y: Math.round(view.height * ANCHOR_WIDE.y) };
}

/** How the sign and the buttons are laid out over the picture, as shares of it, so the words and the picture agree (`TitleScreen.layout`). */
export interface TitleLayout {
    /** A wide, short window: the sign and the buttons in a column left of the gathering. */
    readonly wide: boolean;
    /** How far down the front row's feet stand: the buttons go just under them when the window is not wide. */
    readonly feet: number;
    /** How far across the column of the sign and the buttons ends, just left of the gathering, when the window is wide. */
    readonly columnEnd: number;
    /** How far down the middle of the gathering is: the column is centred on it when the window is wide, so it stands beside the people. */
    readonly middle: number;
}

export function titleLayout(view: { readonly width: number; readonly height: number }): TitleLayout {
    const at = gatheringAt(view);
    return {
        wide: isWide(view),
        feet: at.y / view.height,
        columnEnd: Math.max(0, at.x - GATHERING_REACH.half - COLUMN_GAP) / view.width,
        middle: (at.y - GATHERING_REACH.up / 2) / view.height
    };
}

/** The middle of the front row's feet, in pixels of the backdrop. */
export const SPOT = { x: TITLE_SPOT.x * TILE_SIZE + TILE_SIZE / 2, y: (TITLE_SPOT.y + 1) * TILE_SIZE } as const;

/** Where the camera stands over the backdrop, so the gathering is drawn where the layout wants it (`gatheringAt`), on whole pixels. */
export function titleCamera(view: { readonly width: number; readonly height: number }): { x: number; y: number } {
    const at = gatheringAt(view);
    return { x: SPOT.x - at.x, y: SPOT.y - at.y };
}

/** How far across the gathering reaches either side of its middle, and how far up, in pixels (an avatar is a tile wide and a tile and a half tall). */
export const GATHERING_REACH = {
    half: Math.max(...GATHERING.map((p) => Math.abs(p.dx))) + 8,
    up: -Math.min(...GATHERING.map((p) => p.dy)) + 24
};

/** A repeating moment: true for `length` seconds in every `every`, starting `offset` seconds in. */
const during = (seconds: number, every: number, length: number, offset: number): boolean =>
    (((seconds - offset) % every) + every) % every < length;

/**
 * What a person in the gathering does at this moment, laid over their look: a blink now and then (each at a different moment, so they never all
 * blink together), and the child's wave. No smile: smiles are kept for the moments of happiness in the story.
 */
export function idleAt(index: number, id: string, seconds: number): Partial<AvatarConfig> {
    // A spread of offsets that never lines two people up: the golden ratio, wrapped into the blink's period.
    const offset = ((index * 0.618) % 1) * BLINK_EVERY;
    const pose: { eyePose?: "closed"; armPose?: "wave"; armSide?: "right" } = {};
    if (during(seconds, BLINK_EVERY + index * 0.37, BLINK_SECONDS, offset)) pose.eyePose = "closed";
    if (id === WAVER && during(seconds, WAVE_EVERY, WAVE_SECONDS, 3)) {
        pose.armPose = "wave";
        pose.armSide = "right";
    }
    return pose;
}

/** A button of the title scene, by what it does. */
export type TitleOption = "continue" | "new" | "no" | "yes";
/** What the player chose to do: go on with the auto save, or start again (once any save has been agreed to be erased). */
export type TitleChoice = "continue" | "new";

export interface TitleMenuView {
    readonly options: readonly TitleOption[];
    readonly cursor: number;
    /** Options that are shown but cannot be chosen: Continue, once it has found the save cannot be opened. */
    readonly off: readonly TitleOption[];
    /** Whether Continue has found that the save cannot be opened. */
    readonly unreadable: boolean;
    /** Whether it is asking before the save is erased. */
    readonly asking: boolean;
}

/**
 * The title scene's buttons, as the settings sheet's are (src/systems/settings/rules.ts): Continue when there is a save, and New game, which asks
 * first when there is one, with "No" under the cursor. `chosen` is set once the player has chosen, and the page then leaves the title scene.
 */
export function titleMenu(save: SaveStatus) {
    let asking = false;
    let unreadable = false;
    let chosen: TitleChoice | undefined;
    const options = (): TitleOption[] => (asking ? ["no", "yes"] : save === "none" ? ["new"] : ["continue", "new"]);
    const off = (): TitleOption[] => (!asking && unreadable ? ["continue"] : []);
    let cursor = 0;
    const onNew = () => (cursor = options().indexOf("new"));
    const back = () => {
        if (!asking) return;
        asking = false;
        onNew();
    };
    return {
        get view(): TitleMenuView {
            return { options: options(), cursor, off: off(), unreadable, asking };
        },
        get chosen(): TitleChoice | undefined {
            return chosen;
        },
        move(way: "up" | "down" | "left" | "right") {
            const list = options();
            const step = way === "up" || way === "left" ? -1 : 1;
            for (let i = 1; i <= list.length; i += 1) {
                const next = (cursor + step * i + list.length * i) % list.length;
                if (!off().includes(list[next]!)) return void (cursor = next);
            }
        },
        /** Chooses a button: the one under the cursor, or `index`, for a click or a tap. One that cannot be chosen does nothing. */
        choose(index: number = cursor) {
            if (chosen) return;
            const option = options()[index];
            if (!option || off().includes(option)) return;
            cursor = index;
            if (option === "continue") {
                if (save === "ok") chosen = "continue";
                else {
                    unreadable = true;
                    onNew();
                }
            } else if (option === "new") {
                if (save === "none") chosen = "new";
                else {
                    asking = true;
                    cursor = 0; // "No" is under the cursor first: she must move to say yes.
                }
            } else if (option === "yes") chosen = "new";
            else back();
        },
        /** Esc or X: from the question, back to the title scene with the save kept. */
        back
    };
}

export type TitleMenu = ReturnType<typeof titleMenu>;
