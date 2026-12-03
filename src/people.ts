import type { Direction } from "@ragtechdev/pixel-engine";
import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import { DALIA_LOOK, FATHER_LOOK, HUDA_LOOK, LAYLA_LOOK, LOOK_OF, MARYAM_LOOK, MOTHER_LOOK, RAMI_LOOK, SAMI_LOOK, SISTER_LOOKS, YOUSEF_LOOK } from "./looks.ts";

/** Which room a person is in. */
export type PlaceId = "camp" | "house" | "tent" | "blue";

/** Where a wanderer keeps to, in tiles. */
export interface Roam {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
}

/** Someone Nour can talk to. `x` and `y` are tiles; they stand still unless they have an area to `roam`. They say their `lines` in turn, one a press. */
export interface PersonDef {
    readonly id: string;
    readonly name: string;
    readonly look: AvatarConfig;
    readonly place: PlaceId;
    readonly x: number;
    readonly y: number;
    readonly facing: Direction;
    readonly lines: readonly string[];
    readonly roam?: Roam;
    /** What they do while they stand: poses of the avatar played in a loop, `ms` milliseconds each. `cup` puts a cup of tea in their hand. */
    /** Where, in pixels from their tile's top-left corner, the point they rest on is, when they sit or lie (see `avatarSeat`); left out, it is the middle of the tile, near its foot. For someone standing it nudges the picture. */
    readonly rest?: { readonly x: number; readonly y: number };
    readonly idle?: { readonly frames: readonly Pose[]; readonly ms: number; readonly cup?: true };
}

/** The choices of the avatar that change from one moment to the next: arms, face. */
export type Pose = Pick<AvatarConfig, "armPose" | "armSide" | "expression" | "blush" | "eyePose" | "mouthPose" | "emote" | "bodyPose" | "legs" | "lieSide">;

const STRETCH: readonly Pose[] = [
    { armPose: "work", eyePose: "closed", emote: "sleepy" }, { armPose: "work", eyePose: "closed", emote: "sleepy" }, { armPose: "raised", eyePose: "closed", mouthPose: "open", emote: "sleepy" }, { armPose: "raised", eyePose: "closed", mouthPose: "open" },
    { armPose: "work", expression: "smile", blush: "flushed" }, { armPose: "work", expression: "smile" }, { armPose: "work" }, { armPose: "work" }
];
const SIPPING: readonly Pose[] = [
    { armPose: "carry", armSide: "right" }, { armPose: "carry", armSide: "right" }, { armPose: "carry", armSide: "right" }, { armPose: "carry", armSide: "right", expression: "smile" },
    { armPose: "drink", armSide: "right", eyePose: "closed" }, { armPose: "drink", armSide: "right", eyePose: "closed" }, { armPose: "carry", armSide: "right", expression: "smile", emote: "love" }, { armPose: "carry", armSide: "right" }
];
/** Small moments for neighbours standing about in the camp: a thought, a worry, a spark of delight. */
const MUSING: readonly Pose[] = [{}, {}, {}, { emote: "idea" }, {}, {}];
const WORRYING: readonly Pose[] = [{}, {}, { emote: "sweatdrop" }, {}, {}, {}, {}];
const DELIGHTED: readonly Pose[] = [{}, {}, {}, {}, { emote: "sparkle_eyes", expression: "grin" }, {}];
const FOLDING: readonly Pose[] = [{ armPose: "work" }, { armPose: "work", expression: "smile" }, { armPose: "carry" }, { armPose: "work" }, { armPose: "work" }];
const EXPLAINING: readonly Pose[] = [{ armPose: "work" }, { armPose: "work" }, { armPose: "out", expression: "smile", emote: "exclamation" }, { armPose: "work" }, { armPose: "work", expression: "smile" }, { armPose: "work" }];

/** The family in the tent, Huda in the blue one and the neighbours in the camp. Names and words are placeholders. */
export const PEOPLE: readonly PersonDef[] = [
    { id: "mother", name: "Mother", look: { ...MOTHER_LOOK, bodyPose: "sitFloor", legs: "tucked" }, place: "tent", x: 3, y: 2, facing: "down", idle: { frames: FOLDING, ms: 900 }, lines: ["Ask the neighbours, Nour. Someone is keeping the committee's map.", "Take water. And do not carry more than you can."] },
    { id: "lina", name: "Lina", look: SISTER_LOOKS[0]!, rest: { x: 0, y: -6 }, place: "tent", x: 1, y: 4, facing: "down", idle: { frames: STRETCH, ms: 700 }, lines: ["Will you bring me something from the house? Anything. Even a spoon.", "Is the olive tree still there?"] },
    { id: "sister", name: "Rana", look: { ...SISTER_LOOKS[1]!, bodyPose: "sitFloor", legs: "crossed" }, rest: { x: 16, y: 22 }, place: "tent", x: 5, y: 3, facing: "down", idle: { frames: SIPPING, ms: 600, cup: true }, lines: ["This tea is mostly hot water. Mother says it still counts.", "I am drawing the house from memory. The door is too small. It was bigger.", "Mother says I have to wait until you are back."] },
    { id: "father", name: "Father", look: FATHER_LOOK, place: "tent", x: 3, y: 3, facing: "up", idle: { frames: EXPLAINING, ms: 800 }, lines: ["The committee will mark the safe paths. Stay on them.", "Come back before dark, and tell me what the wall looks like."] },
    { id: "huda", name: "Huda", look: HUDA_LOOK, place: "blue", x: 3, y: 3, facing: "down", lines: ["Go on, the house is waiting."] },

    { id: "dalia", name: "Dalia", look: DALIA_LOOK, place: "camp", x: 8, y: 6, facing: "down", idle: { frames: WORRYING, ms: 1100 }, roam: { x: 8, y: 5, width: 3, height: 4 },
        lines: ["The committee's map? Huda was given it, I think. The blue tent, east side, near the end. She is always inside, folding something.", "Mind the ropes. Everyone has tripped on the ropes."] },
    { id: "rami", name: "Rami", look: RAMI_LOOK, place: "camp", x: 2, y: 4, facing: "down", idle: { frames: DELIGHTED, ms: 1200 }, roam: { x: 0, y: 3, width: 6, height: 3 },
        lines: ["I counted the tents. Eighteen. The blue one is my favourite.", "Race you to the red tent! No? Fine."] },
    { id: "yousef", name: "Yousef", look: YOUSEF_LOOK, place: "camp", x: 9, y: 10, facing: "left",
        lines: ["Sit, sit. Nobody is in a hurry in the morning.", "Your mother's tea is the best in the camp. Do not tell the others I said so."] },
    { id: "layla", name: "Layla", look: LAYLA_LOOK, place: "camp", x: 1, y: 9, facing: "down", roam: { x: 0, y: 8, width: 4, height: 3 },
        lines: ["A map of the safe paths? Ask Huda. Colours, Nour: blue, yellow, red. Find the blue one and you are there.", "I hung my washing on the yellow tent's rope. It does not mind."] },
    { id: "sami", name: "Sami", look: SAMI_LOOK, place: "camp", x: 14, y: 14, facing: "up",
        idle: { frames: MUSING, ms: 1300 }, lines: ["Safe paths? Huda has the map. East of here, past the orange tent, then up.", "I fix radios. If you find a battery, I will find you a radio."] },
    { id: "maryam", name: "Maryam", look: MARYAM_LOOK, place: "camp", x: 12, y: 6, facing: "right", roam: { x: 11, y: 6, width: 4, height: 2 },
        lines: ["You are going to the house? Take a scarf for the dust.", "My window faced the sea. Tell me if the glass is still in it."] }
];

export const peopleIn = (place: PlaceId): readonly PersonDef[] => PEOPLE.filter((p) => p.place === place);
export { LOOK_OF };
