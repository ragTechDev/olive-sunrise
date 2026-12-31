// The shelter's give-out and the family's morning meal (docs/systems/shelter-aid.md): in the afternoon the table is set and the neighbours queue; Dalia
// gives Nour a bowl (she eats it there) and a bag for her family; she carries the bag to her mother; the next morning the whole family sits to a meal
// before the day begins. Nothing here can be missed for good: a neighbour brings the bag if she never came, and the meal is had either way.
import { AID_CLOSE, AID_OPEN, BOWL_STAMINA, NEVER_FULL } from "./tuning.ts";
import * as textEn from "./text.ts";
import { MORNING_STAMINA } from "../stamina/tuning.ts";
import type { StoryContext } from "../../story/context.ts";
import { add, count, take } from "../items/rules.ts";
import { words } from "../../i18n/index.ts";

const text = words(textEn);

export function aidStep({ s, clock, dialogue, say, note }: StoryContext, eat: (to: number, done?: () => void) => void) {
    return {
        /** Run every frame: the give-out opens in the afternoon (once she is out of the tent) and closes as the light turns. */
        tick() {
            if (s.aidDay !== clock.day && s.phase !== "tent" && clock.hour >= AID_OPEN && clock.hour < AID_CLOSE) {
                s.aidDay = clock.day;
                s.aidOpen = true;
                s.aidServed = false;
            }
            if (s.aidOpen && clock.hour >= AID_CLOSE) s.aidOpen = false;
        },
        /** Nour speaks to Dalia at the table: true if it was the give-out. She gets a bowl, eats it there, and takes the family's bag. */
        serve(): boolean {
            if (dialogue.active || !s.aidOpen) return false;
            if (s.aidServed) {
                say(text.DALIA_DONE);
                return true;
            }
            say(text.DALIA_SERVE, () => {
                const to = Math.max(s.stamina, Math.min(NEVER_FULL, s.stamina + BOWL_STAMINA));
                eat(to, () => {
                    add(s, "food-bag");
                    s.aidServed = true;
                    note(text.NOTE_RATIONS);
                    say(text.DALIA_BAG);
                });
            });
            return true;
        },
        /** Nour speaks to her mother with food in her bag: true if she hands it over (the table in the tent fills up). */
        deliver(): boolean {
            if (dialogue.active || (count(s, "food-bag") === 0 && count(s, "bread") === 0)) return false;
            const bag = take(s, "food-bag");
            const bread = take(s, "bread");
            s.aidDelivered = true;
            say([...(bag ? text.MOTHER_BAG : []), ...(bread ? text.MOTHER_BREAD : [])]);
            return true;
        },
        /** She wakes in the family tent already holding her mother's bread, and eats it (no one speaks): her stamina fills to MORNING_STAMINA, and is never taken down by it. What she still carried goes to the family's table. */
        morningMeal() {
            if (dialogue.active) return;
            take(s, "food-bag");
            take(s, "bread");
            s.aidDelivered = true;
            eat(Math.max(s.stamina, MORNING_STAMINA));
        }
    };
}
