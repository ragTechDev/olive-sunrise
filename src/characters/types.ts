import type { Direction } from "@ragtechdev/pixel-engine";
import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import type { PlaceId } from "../places/types.ts";

/** Where a wanderer keeps to, in tiles. */
export interface Roam {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
}

/**
 * Someone Nour can talk to. `x` and `y` are tiles; they stand still unless they have an area to `roam`. What they say is in `src/content/` (see `src/story/dialogue.ts`),
 * one a press.
 */
export interface PersonDef {
    readonly id: string;
    readonly name: string;
    readonly look: AvatarConfig;
    readonly place: PlaceId;
    /**
     * In their own tent, not out in the camp: they are not drawn, do not stroll and cannot be talked to until a scene brings them out
     * (a give-out, a queue). Most of the camp is indoors at any hour, so the few who are out are the ones Nour is meant to get to know.
     */
    readonly indoors?: true;
    readonly x: number;
    readonly y: number;
    readonly facing: Direction;
    readonly roam?: Roam;
    /** They run, not stroll: quicker, and hardly pausing. For the children and teenagers of the camp. */
    readonly run?: true;
    /**
     * What they do while they stand: poses of the avatar played in a loop, `ms` milliseconds each. `cup` puts a cup of tea in their hand.
     */
    /**
     * Where, in pixels from their tile's top-left corner, the point they rest on is, when they sit or lie (see `avatarSeat`); left out,
     * it is the middle of the tile, near its foot. For someone standing it nudges the picture.
     */
    readonly rest?: { readonly x: number; readonly y: number };
    readonly idle?: { readonly frames: readonly Pose[]; readonly ms: number; readonly cup?: true };
}

/** The choices of the avatar that change from one moment to the next: arms, face. */
export type Pose = Pick<
    AvatarConfig,
    "armPose" | "armSide" | "expression" | "blush" | "eyePose" | "mouthPose" | "emote" | "bodyPose" | "legs" | "lieSide"
>;
