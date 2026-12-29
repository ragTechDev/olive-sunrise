// The title scene (docs/systems/title-scene.md): who stands in the gathering and where, how lightly they move, and where the gathering sits in a
// window of any shape. No drawing and no words: `src/render/title.ts` draws it and `src/ui/TitleScreen.ts` puts the sign and the buttons over it.
import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import { TILE_SIZE } from "@ragtechdev/pixel-sprites";
import { TITLE_SPOT } from "../../places/index.ts";
import { ANCHOR, ANCHOR_WIDE, BLINK_EVERY, BLINK_SECONDS, ROW_GAP, SPACING, WAVE_EVERY, WAVE_SECONDS, WIDE_RATIO } from "./tuning.ts";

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

/** Where the middle of the front row's feet is drawn, in pixels of the picture, for a view this size. */
export function gatheringAt(view: { readonly width: number; readonly height: number }): { x: number; y: number } {
    const at = isWide(view) ? ANCHOR_WIDE : ANCHOR;
    return { x: Math.round(view.width * at.x), y: Math.round(view.height * at.y) };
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
