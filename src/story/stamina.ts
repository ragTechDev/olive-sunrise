// Stamina, in olives (docs/systems/stamina.md): eating fills it, a little at a time while she chews. Nothing here ever hurts her.
import { EAT_SECONDS, MAX_STAMINA } from "../content/ch1/opening/stamina.ts";
import type { StoryContext } from "./context.ts";

export function staminaStep({ s }: StoryContext) {
    let then: (() => void) | undefined;
    return {
        /** Nour eats: the olives fill up to `to` over a few seconds, then `done` runs. The meter shows from now on. */
        eat(to: number, done?: () => void) {
            s.staminaShown = true;
            then = done;
            s.eating = { left: EAT_SECONDS, total: EAT_SECONDS, from: s.stamina, to: Math.min(MAX_STAMINA, to) };
        },
        /** Run every frame. */
        tick(dt: number) {
            const e = s.eating;
            if (!e) return;
            e.left = Math.max(0, e.left - dt);
            const done = 1 - e.left / e.total;
            // In halves of an olive, so a meal can fill her to part of one.
            s.stamina = Math.round((e.from + (e.to - e.from) * done) * 2) / 2;
            if (e.left > 0) return;
            s.stamina = e.to;
            s.eating = undefined;
            const run = then;
            then = undefined;
            run?.();
        }
    };
}
