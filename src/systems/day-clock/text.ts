// Words only: what Nour says as the light goes (docs/systems/day-clock.md). The numbers are in `tuning.ts`.
import type { Talk } from "../../content/types.ts";

/** Said once at seven, as the sun goes: her own thoughts, in a box with her face (she is alone, not in a talk with anyone). */
export const DUSK_LINES: Talk[] = [
    { speaker: "nour", text: "The light is going. Mother will be watching the door. I should head home before the street is dark." }
];
/** She tries to lie down before the evening: her own thought. */
export const NOT_SLEEPY: Talk[] = [{ speaker: "nour", text: "It is too early to sleep. There is still light, and still work." }];

/** Once it is dark every action but the map and the bed is turned down in her own words, one after another. */
export const TOO_DARK: readonly Talk[][] = [
    [{ speaker: "nour", text: "", emote: "sleepy" }],
    [{ speaker: "nour", text: "", emote: "gloom" }],
    [{ speaker: "nour", text: "", emote: "sleepy" }]
];

/** She uses her mattress after dark: a small question, Yes first, so A alone says yes. */
export const BED_ASK: Talk[] = [
    {
        speaker: "nour",
        text: "Go to bed?",
        choices: [
            { label: "Yes, go to bed.", value: "sleep" },
            { label: "Not yet.", value: "no" }
        ]
    }
];
