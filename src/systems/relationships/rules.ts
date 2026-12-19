// Trust between Nour and her neighbours (docs/systems/relationships.md): points that only ever go up, four to a heart, and special scenes
// (heart events) that open at a number of hearts. No decay and no penalty: a neighbour is never worse off for anything she does.
import * as textEn from "./text.ts";
import type { HeartEvent } from "../../content/types.ts";
import type { StoryContext } from "../../story/context.ts";
import { add } from "../items/rules.ts";
import type { HeartPop, Relationship } from "../../story/types.ts";
import { words } from "../../i18n/index.ts";

const text = words(textEn);

/** Points to a heart: a first chat of the day is a third of one, a favour fills one, so hearts come slowly. */
export const POINTS_PER_HEART = 3;
/** The most hearts a neighbour can give (docs/systems/relationships.md). */
export const MAX_HEARTS = 5;

/** Nour's own family, by person id: they have no hearts. */
export const FAMILY: readonly string[] = ["mother", "father", "sister", "lina", "nour"];

export const heartsOf = (points: number) => Math.min(MAX_HEARTS, Math.floor(points / POINTS_PER_HEART));

/** Anyone but the family can have a heart: a named friend, or any neighbour under their id with a capital. */
const friendOf = (who: string) =>
    text.FRIENDS.find((f) => f.id === who) ??
    (FAMILY.includes(who) || !who ? undefined : { id: who, name: who[0]!.toUpperCase() + who.slice(1) });

export function relationshipsStep(ctx: StoryContext, events: readonly HeartEvent[]) {
    const { s, clock, say, note } = ctx;
    let seq = 0;

    /** Trust grows. A heart that is new is shown for a moment. */
    const gain = (who: string, points: number) => {
        const friend = friendOf(who);
        if (!friend || points <= 0) return;
        const before = heartsOf(s.hearts[who] ?? 0);
        s.hearts = { ...s.hearts, [who]: (s.hearts[who] ?? 0) + points };
        const after = heartsOf(s.hearts[who]);
        if (after > before) {
            seq += 1;
            s.heartPop = { id: who, name: friend.name, hearts: after, seq } satisfies HeartPop;
        }
    };

    /** A heart event that is due for this neighbour: enough hearts, the right time of day, and not yet seen. */
    const dueEvent = (who: string) =>
        events.find(
            (e) =>
                e.who === who &&
                !s.eventsDone.includes(e.id) &&
                (s.hearts[who] ?? 0) >= e.hearts * POINTS_PER_HEART &&
                clock.hour >= e.afterHour
        );

    /** A heart event is a chat away: its hour has come, it has not happened, and the trust is within one chat of its hearts. */
    const eventNear = (who: string) =>
        events.some(
            (e) =>
                e.who === who &&
                !s.eventsDone.includes(e.id) &&
                clock.hour >= e.afterHour &&
                (s.hearts[who] ?? 0) >= e.hearts * POINTS_PER_HEART - 1
        );

    return {
        gain,
        eventNear,
        relationships(): Relationship[] {
            return Object.keys(s.hearts)
                .map((id) => friendOf(id))
                .filter((f): f is { id: string; name: string } => !!f && (s.hearts[f.id] ?? 0) > 0)
                .map((f) => ({
                    id: f.id,
                    name: f.name,
                    points: s.hearts[f.id],
                    hearts: heartsOf(s.hearts[f.id])
                }));
        },
        /** Nour meets a neighbour. True if a heart event began. */
        meet(who: string): boolean {
            if (ctx.dialogue.active) return false;
            // The first chat of a day with a neighbour is worth a little: talking often fills their hearts over the days.
            if (friendOf(who) && s.chatDay[who] !== clock.day) {
                s.chatDay = { ...s.chatDay, [who]: clock.day };
                gain(who, 1);
            }
            const event = dueEvent(who);
            if (!event) return false;
            s.eventsDone = [...s.eventsDone, event.id];
            say(event.lines, () => {
                note(event.note);
                const { item, skill } = event.reward;
                if (item) add(s, item.id, item.count);
                if (skill && !s.skills.includes(skill)) s.skills = [...s.skills, skill];
            });
            return true;
        }
    };
}
