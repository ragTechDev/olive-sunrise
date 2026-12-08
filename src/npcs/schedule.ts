// Where a person is through the day, as data. Each person has a `schedule.ts` beside their profile: a default plan and rules that change it.
// The rules that match the moment (the hour, the phase of the story) are laid over the default, most specific last, so a person with no rules
// is simply where their default says. No timer here threatens anything: a schedule only says where people are, never what Nour loses.
import type { Direction } from "@ragtechdev/pixel-engine";
import type { When } from "../content/types.ts";
import { matches, specificity, type Moment } from "../story/when.ts";
import type { Pose, Roam } from "./types.ts";

/** What a person is doing with their time. Fields left out keep what the default (or a less specific rule) says. */
export interface Plan {
    /** In their own tent, not out in the camp: not drawn, not strolling, and cannot be talked to until a scene brings them out (a give-out, a queue). */
    readonly indoors?: boolean;
    /** The area they stroll in, in tiles; without one they stand where their profile puts them. */
    readonly roam?: Roam;
    /** Standing at this tile, facing this way, instead of where their profile puts them (the give-out's table and queue). */
    readonly at?: { readonly x: number; readonly y: number; readonly facing: Direction };
    /** A pose laid over their look and idle for as long as the rule holds (Mother holding out the newspaper, Huda's hands at work). */
    readonly pose?: Partial<Pose>;
    /** Walking home to their tent, one after another, so that by sunset the camp is empty of them. */
    readonly home?: boolean;
}

export interface Rule {
    readonly when: When;
    readonly plan: Plan;
}

export interface Schedule {
    readonly default: Plan;
    readonly rules: readonly Rule[];
}

export type { Moment };

/** From this hour the people of the camp go home to their tents. */
export const EVENING_FROM = 18;

/** The rule every neighbour of the camp shares: from six, once the morning errands have begun, they go home. */
export const EVENING: Rule = {
    when: { hours: [EVENING_FROM, 24], phase: ["errand", "map", "walk", "clearing", "parts"] },
    plan: { home: true }
};

/** A schedule that keeps to one place by day and goes home in the evening, with whatever else the person adds. */
export const routine = (plan: Plan = {}, rules: readonly Rule[] = []): Schedule => ({ default: plan, rules: [EVENING, ...rules] });

/** What this person is doing now: the default, with the matching rules laid over it, the most specific last (ties keep the order written). */
export function planAt(schedule: Schedule, at: Moment, who = ""): Plan {
    const mine = schedule.rules
        .map((rule, index) => ({ rule, index }))
        .filter(({ rule }) => matches(who, rule.when, at))
        .sort((a, b) => specificity(a.rule.when) - specificity(b.rule.when) || a.index - b.index);
    return mine.reduce<Plan>((plan, { rule }) => ({ ...plan, ...rule.plan }), schedule.default);
}

/** The hour from which this person goes home (Infinity if they never do), for staggering who sets out first. */
export const homeFrom = (schedule: Schedule): number =>
    Math.min(Infinity, ...schedule.rules.filter((r) => r.plan.home && r.when.hours).map((r) => r.when.hours![0]));
