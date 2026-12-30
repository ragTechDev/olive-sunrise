// Stamina, in percent of full (docs/systems/stamina.md): eating fills it, a little at a time while she chews. Nothing here ever hurts her.
import {
    BEAT_FRAMES,
    BEAT_FRAME_SECONDS,
    DRAINED_AT,
    EAT_SECONDS,
    EAT_STEP,
    FAINT_FATIGUE,
    FAINT_SECONDS,
    MAX_FATIGUE,
    MAX_STAMINA,
    MORNING_STAMINA,
    SLEEP_FATIGUE_RELIEF,
    SPENT_AT,
    SPENT_WORK_FATIGUE,
    TIRED_AT,
    WEARY_AT,
    WORN_AT
} from "./tuning.ts";
import * as textEn from "./text.ts";
import type { StoryContext } from "../../story/context.ts";
import { words } from "../../i18n/index.ts";

const text = words(textEn);

type State = StoryContext["s"];

/** How spent her strength looks, from nothing to sitting down. */
export type Tiredness = "fine" | "tired" | "worn" | "spent";
/** How worn out she is from days of hard work. */
export type Wear = "none" | "weary" | "drained";
/** The state she has just reached, which she acts out once: stamina going down a step, or fatigue going up one. */
export type Beat = "tired" | "worn" | "spent" | "weary" | "drained";
/** What the picture of her needs to know (docs/systems/stamina.md): there is no meter, so the body is all there is. */
export interface Body {
    readonly tiredness: Tiredness;
    readonly wear: Wear;
    /** She has passed out and lies on the ground. */
    readonly fainted: boolean;
    /** Seconds since she went down, while she lies there. */
    readonly lying: number;
    /** The state she reached a moment ago, and how long she has been acting it out. */
    readonly beat: { readonly kind: Beat; readonly time: number } | undefined;
}

const TIREDNESS_RANK: Record<Tiredness, number> = { fine: 0, tired: 1, worn: 2, spent: 3 };
const WEAR_RANK: Record<Wear, number> = { none: 0, weary: 1, drained: 2 };

export const tirednessOf = (stamina: number): Tiredness =>
    stamina <= SPENT_AT ? "spent" : stamina <= WORN_AT ? "worn" : stamina <= TIRED_AT ? "tired" : "fine";
export const wearOf = (fatigue: number): Wear => (fatigue >= DRAINED_AT ? "drained" : fatigue >= WEARY_AT ? "weary" : "none");
/** She has lain on the ground her time: neighbours carry her off, and the rest of the day is lost. */
export const faintOver = (s: Pick<State, "fainted">): boolean => !!s.fainted && s.fainted.left <= 0;
export const bodyOf = (s: Pick<State, "stamina" | "fatigue" | "fainted" | "beat">): Body => ({
    tiredness: tirednessOf(s.stamina),
    wear: wearOf(s.fatigue),
    fainted: s.fainted !== undefined,
    lying: s.fainted ? FAINT_SECONDS - s.fainted.left : 0,
    beat: s.beat
});

/** A piece of heavy work spends stamina, and spent as she is, it wears her too. */
export function spend(s: State, cost: number) {
    s.stamina = Math.max(0, s.stamina - cost);
    if (s.stamina <= SPENT_AT) s.fatigue = Math.min(MAX_FATIGUE, s.fatigue + SPENT_WORK_FATIGUE);
}

/**
 * Whether heavy work must wait: she is lying where she fell, or worn out for the day (a sentence says so), or has no strength left and
 * passes out (a moment, then she wakes). Nothing is lost and nobody is hurt: she wakes on the spot.
 */
export function stopsWork(s: State): "lying" | "faint" | "worn-out" | undefined {
    if (s.fainted) return "lying";
    if (s.fatigue >= DRAINED_AT) return "worn-out";
    if (s.stamina > 0) return undefined;
    s.fainted = { left: FAINT_SECONDS };
    s.beat = undefined;
    s.fatigue = Math.min(MAX_FATIGUE, s.fatigue + FAINT_FATIGUE);
    return "faint";
}

/** A night's sleep: fatigue comes only part of the way down. It feeds nobody: stamina comes back with the morning meal (`wakeFed`). */
export function sleepOff(s: State) {
    s.fatigue = Math.max(0, s.fatigue - SLEEP_FATIGUE_RELIEF);
}

/** The morning's food: stamina comes up (never to full). */
export function wakeFed(s: State) {
    s.stamina = Math.max(s.stamina, MORNING_STAMINA);
}

export function staminaStep({ s, say }: StoryContext) {
    let then: (() => void) | undefined;
    let still = true;
    let free = true;
    return {
        /**
         * Whether nothing else is going on: nobody is talking, nothing is flying to her hands, no fade is under way. A state she reaches is acted out
         * only then, so what her action brought (a find, a scene, a new place) is seen first.
         */
        free(isFree: boolean) {
            free = isFree;
        },
        /** Whether Nour is standing still: a state she has just reached is acted out only then, and waits while she walks. */
        stand(isStill: boolean) {
            still = isStill;
        },
        /** Nour eats: her strength fills up to `to` over a few seconds, then `done` runs. */
        eat(to: number, done?: () => void) {
            then = done;
            s.eating = { left: EAT_SECONDS, total: EAT_SECONDS, from: s.stamina, to: Math.min(MAX_STAMINA, to) };
        },
        /** Run every frame. */
        tick(dt: number) {
            // A step down in strength or a step up in wear is acted out once; stepping back up or down is only noticed, with no show.
            const now = bodyOf(s);
            const worse =
                WEAR_RANK[now.wear] > WEAR_RANK[s.seen.wear] && now.wear !== "none"
                    ? (now.wear as Beat)
                    : TIREDNESS_RANK[now.tiredness] > TIREDNESS_RANK[s.seen.tiredness] && now.tiredness !== "fine"
                      ? (now.tiredness as Beat)
                      : undefined;
            // A state she has reached waits (unseen) until the moment is free; getting better is only noticed.
            if (!worse || s.fainted || (free && !s.beat)) s.seen = { tiredness: now.tiredness, wear: now.wear };
            if (worse && free && !s.beat && !s.fainted) s.beat = { kind: worse, time: 0 };
            if (s.beat && still && !s.fainted) {
                s.beat.time += dt;
                if (s.beat.time >= BEAT_FRAMES[s.beat.kind] * BEAT_FRAME_SECONDS) {
                    const kind = s.beat.kind;
                    s.beat = undefined;
                    // When the acting is over she says a few words, alone, in her box.
                    say(text.AFTER[kind]);
                }
            }
            const lying = s.fainted;
            if (lying) {
                lying.left = Math.max(0, lying.left - dt);
                // When she has lain her time, she stays where she fell until the scene carries her off (`faintOver`, then `carryOff`).
                return;
            }
            const e = s.eating;
            if (!e) return;
            e.left = Math.max(0, e.left - dt);
            const done = 1 - e.left / e.total;
            // In steps of EAT_STEP, so the fill is seen in a few even steps, never past where the meal starts or ends (a start off the steps).
            const step = Math.round((e.from + (e.to - e.from) * done) / EAT_STEP) * EAT_STEP;
            s.stamina = Math.min(Math.max(e.from, e.to), Math.max(Math.min(e.from, e.to), step));
            if (e.left > 0) return;
            s.stamina = e.to;
            s.eating = undefined;
            const run = then;
            then = undefined;
            run?.();
        }
    };
}
