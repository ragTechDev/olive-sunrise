// How Nour's strength shows on her body (docs/systems/stamina.md): there is no meter. When a state is reached she acts it out once, slowly (the kit's
// tiredness gestures, a frame at a time), and then holds the pose: stooped, sitting, lying, or sitting, the blue drained down her face; a small one (a brow wiped, a head shaken) ends.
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
 * Her body this moment. Lying where she fell (a slow fall, green); else, standing still, the state she has just reached being acted out; else the
 * pose it leaves her in: drained and sitting with her head in her hands (blue), spent and sitting, worn and stooped. Walking, she is on her feet,
 * stooped or head down, the acting waits for her to stop.
 */
export function bodyLook(body: Body, moving: boolean): BodyLook {
    if (body.fainted) return show(frameOf(gestures.faint, body.lying));
    if (!moving && body.beat) return show(frameOf(SEQUENCE[body.beat.kind], body.beat.time));
    if (body.wear === "drained")
        return moving ? { look: { drain: "low", headPose: "lowered", expression: "frown" } } : show(gestures.drained.at(-1)!);
    if (body.tiredness === "spent") return moving ? { look: { headPose: "lowered", expression: "frown" } } : show(gestures.slump.at(-1)!);
    if (body.tiredness === "worn") return moving ? { look: { headPose: "lowered" } } : show(gestures.stoop.at(-1)!);
    return { look: {} };
}
