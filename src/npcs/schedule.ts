// Where a person is through the day, as data. Each person has a `schedule.ts` beside their profile: a default plan and rules that change it.
// The rules that match the moment (the hour, the phase of the story) are laid over the default, most specific last, so a person with no rules
// is simply where their default says. No timer here threatens anything: a schedule only says where people are, never what Nour loses.
import type { Phase } from "../story/types.ts";
import type { Roam } from "./types.ts";

/** What a person is doing with their time. Fields left out keep what the default (or a less specific rule) says. */
export interface Plan {
    /** In their own tent, not out in the camp: not drawn, not strolling, and cannot be talked to until a scene brings them out (a give-out, a queue). */
    readonly indoors?: boolean;
    /** The area they stroll in, in tiles; without one they stand where their profile puts them. */
    readonly roam?: Roam;
    /** Walking home to their tent, one after another, so that by sunset the camp is empty of them. */
    readonly home?: boolean;
}

/** When a rule applies. Leave a key out and it applies to any value of it; a rule with more keys is more specific. */
export interface ScheduleWhen {
    /** The hours it applies in, from the first (included) to the second (excluded). */
    readonly hours?: readonly [number, number];
    /** One step of the opening arc, or several. */
    readonly phase?: Phase | readonly Phase[];
}

export interface Rule {
    readonly when: ScheduleWhen;
    readonly plan: Plan;
}

export interface Schedule {
    readonly default: Plan;
    readonly rules: readonly Rule[];
}

/** Where the story is, as far as a schedule is concerned. */
export interface Moment {
    readonly hour: number;
    readonly phase: Phase;
}

/** From this hour the people of the camp go home to their tents. */
export const EVENING_FROM = 18;

/** The rule every neighbour of the camp shares: from six, once the morning errands have begun, they go home. */
export const EVENING: Rule = {
    when: { hours: [EVENING_FROM, 24], phase: ["errand", "map", "walk", "clearing", "parts"] },
    plan: { home: true }
};

/** A schedule that keeps to one place by day and goes home in the evening, with whatever else the person adds. */
export const routine = (plan: Plan = {}, rules: readonly Rule[] = []): Schedule => ({ default: plan, rules: [EVENING, ...rules] });

const applies = (when: ScheduleWhen, at: Moment): boolean => {
    if (when.hours && !(at.hour >= when.hours[0] && at.hour < when.hours[1])) return false;
    if (when.phase !== undefined) {
        const phases: readonly Phase[] = Array.isArray(when.phase) ? when.phase : [when.phase as Phase];
        if (!phases.includes(at.phase)) return false;
    }
    return true;
};

const specificity = (when: ScheduleWhen) => Object.values(when).filter((v) => v !== undefined).length;

/** What this person is doing now: the default, with the matching rules laid over it, the most specific last (ties keep the order written). */
export function planAt(schedule: Schedule, at: Moment): Plan {
    const mine = schedule.rules
        .map((rule, index) => ({ rule, index }))
        .filter(({ rule }) => applies(rule.when, at))
        .sort((a, b) => specificity(a.rule.when) - specificity(b.rule.when) || a.index - b.index);
    return mine.reduce<Plan>((plan, { rule }) => ({ ...plan, ...rule.plan }), schedule.default);
}

/** The hour from which this person goes home (Infinity if they never do), for staggering who sets out first. */
export const homeFrom = (schedule: Schedule): number =>
    Math.min(Infinity, ...schedule.rules.filter((r) => r.plan.home && r.when.hours).map((r) => r.when.hours![0]));
