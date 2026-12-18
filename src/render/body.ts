// How Nour's strength shows on her body (docs/systems/stamina.md): there is no meter. When a state is reached she acts it out once, slowly (the kit's
// tiredness gestures, a frame at a time), and then she is upright again, walking as usual: only a fall holds (lying), and being drained leaves the blue on her face.
import { gestures, type AvatarConfig, type Raster } from "@ragtechdev/pixel-sprites";
import type { Direction } from "@ragtechdev/pixel-engine";
import type { Body } from "../systems/stamina/rules.ts";
import { BEAT_FRAME_SECONDS } from "../systems/stamina/tuning.ts";

export interface BodyLook {
    /** What to lay over her look. */
    readonly look: Partial<AvatarConfig>;
    /** She turns her head from side to side: the way she faces for this frame (a shaken head). */
    readonly facing?: Direction;
    /** Her handkerchief is in her hand. */
    readonly cloth?: boolean;
}

/** Her handkerchief: a small cream square with a fold, for the hand that wipes her brow. */
export const handkerchief: Raster = {
    width: 4,
    height: 3,
    colors: ["#00000000", "#f4ead2", "#cdb88f"],
    px: Uint8Array.from([0, 1, 1, 0, 1, 1, 2, 1, 0, 1, 1, 0])
};

/** The kit's sequence for each state. */
export const SEQUENCE = {
    tired: gestures.wipeBrow,
    worn: gestures.stoop,
    spent: gestures.slump,
    weary: gestures.headache,
    drained: gestures.drained
} as const;

const sides: Record<string, Direction> = { left: "left", right: "right" };

/** A frame of a sequence as a look: a turn of the head becomes the way she faces, and the cloth shows when the hand is at her brow. */
function show(frame: (typeof gestures.faint)[number]): BodyLook {
    const { headOrientation, ...look } = frame;
    return { look, facing: headOrientation ? sides[headOrientation] : undefined, cloth: look.armPose === "brow" };
}

const frameOf = <T>(frames: readonly T[], seconds: number): T =>
    frames[Math.min(frames.length - 1, Math.floor(seconds / BEAT_FRAME_SECONDS))];

/**
 * Her body this moment. Lying where she fell (a slow fall, green); else, standing still, the state she has just reached being acted out; else upright, drained
 * only tinting her face blue. The slouch belongs to the acting, nothing holds it.
 */
export function bodyLook(body: Body, moving: boolean): BodyLook {
    if (body.fainted) return show(frameOf(gestures.faint, body.lying));
    // The acting is done facing front, whichever way she was walking.
    if (!moving && body.beat) return { ...show(frameOf(SEQUENCE[body.beat.kind], body.beat.time)), facing: "down" };
    if (body.wear === "drained") return { look: { drain: "low" } };
    return { look: {} };
}
