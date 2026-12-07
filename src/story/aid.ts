// The shelter's give-out and the family's supper (docs/systems/shelter-aid.md): in the afternoon the table is set and the neighbours queue; Dalia
// gives Nour a bowl (she eats it there) and a bag for her family; she carries the bag to her mother; at night the whole family sits to supper
// before she sleeps. Nothing here can be missed for good: a neighbour brings the bag if she never came, and the supper is had either way.
import {
    AID_CLOSE,
    AID_OPEN,
    BOWL_OLIVES,
    DALIA_BAG,
    DALIA_DONE,
    DALIA_SERVE,
    MOTHER_BAG,
    MOTHER_BREAD,
    BED_GOODNIGHT,
    BED_MEAL,
    NEVER_FULL,
    NOTE_RATIONS,
    SUPPER,
    SUPPER_BROUGHT
} from "../content/ch1/opening/aid.ts";
import { MAX_STAMINA } from "../content/ch1/opening/stamina.ts";
import type { StoryContext } from "./context.ts";
import { add, count, take } from "./items.ts";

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
                say(DALIA_DONE);
                return true;
            }
            say(DALIA_SERVE, () => {
                const to = Math.max(s.stamina, Math.min(NEVER_FULL, s.stamina + BOWL_OLIVES));
                eat(to, () => {
                    add(s, "food-bag");
                    s.aidServed = true;
                    note(NOTE_RATIONS);
                    say(DALIA_BAG);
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
            say([...(bag ? MOTHER_BAG : []), ...(bread ? MOTHER_BREAD : [])]);
            return true;
        },
        /** After supper, at bedtime: her mother gives her a little more to eat (the bread flies across), then she goes to bed. Once per lying down. */
        beginBed() {
            if (s.bedStage !== undefined || dialogue.active) return;
            s.bedStage = "meal";
            say(BED_MEAL, () => {
                s.breadHandoff = "mother";
            });
        },
        /** The bread has landed in her hands: she eats it, her mother wishes her goodnight, and she walks to her mattress. */
        bedMealArrived() {
            eat(Math.min(MAX_STAMINA, s.stamina + 2), () => {
                say(BED_GOODNIGHT, () => {
                    s.bedStage = "walk";
                });
            });
        },
        /** She has reached her mattress and lain down. */
        lieDown() {
            s.bedStage = "lie";
        },
        /** Night, in the tent: supper, once a day. True if it began (and she sleeps when it ends). */
        supper(): boolean {
            if (s.supperDay === clock.day || dialogue.active) return false;
            s.supperDay = clock.day;
            // What she still carries goes on the table; if she brought nothing, a neighbour has brought the family's bag.
            const brought = [take(s, "food-bag"), take(s, "bread")].some(Boolean);
            const fromHer = brought || s.aidDelivered;
            s.aidDelivered = true;
            say(fromHer ? SUPPER : SUPPER_BROUGHT);
            return true;
        }
    };
}
