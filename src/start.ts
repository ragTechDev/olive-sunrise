// How the page opens, read from its address (docs/systems/player-choice.md). A link that names how to start (`?new`, `?slot=name`, or, in dev,
// `?stage=ch1/fig-lane` for a stage that exists) goes straight into the game as it always has, so saved stages, tests and shared links keep
// working; only the plain address opens on the title scene. No DOM here, so it is tested in Node.
import { AUTO } from "./saves.ts";

export type Start =
    /** `?new`: the save is erased and the game starts afresh. */
    | { readonly kind: "new" }
    /** `?stage=...`: a ready-made stage, by its name (dev only). */
    | { readonly kind: "stage"; readonly stage: string }
    /** `?slot=name`: a named save. */
    | { readonly kind: "slot"; readonly slot: string }
    /** The plain address: the title scene, which offers to continue the auto save. */
    | { readonly kind: "title"; readonly slot: typeof AUTO };

/** How to open, from the address's parameters; `hasStage` says whether a stage of that name exists (in the build, none do). */
export function startFrom(params: URLSearchParams, hasStage: (name: string) => boolean): Start {
    if (params.has("new")) return { kind: "new" };
    const stage = params.get("stage");
    if (stage && hasStage(stage)) return { kind: "stage", stage };
    const slot = params.get("slot");
    if (slot) return { kind: "slot", slot };
    return { kind: "title", slot: AUTO };
}
