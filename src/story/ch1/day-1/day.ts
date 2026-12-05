// Day 1, the light: dusk, the dark that turns every action down, and sleeping in the family tent. See docs/systems/day-clock.md.
import { DUSK, DUSK_LINES, SUNRISE, SUNSET, TOO_DARK } from "../../../content/ch1/day-1/clock.ts";
import type { StoryContext } from "../../context.ts";

export function dayStep({ s, dialogue, clock, say }: StoryContext) {
    const night = () => clock.hour >= SUNSET;
    return {
        night,
        /** Run every frame: as the light goes, Nour says it is time to go back (once, and never over the opening scene). */
        tick() {
            if (s.duskSaid || s.phase === "tent" || dialogue.active || clock.hour < DUSK) return;
            s.duskSaid = true;
            say(DUSK_LINES);
        },
        /** She tries something after sunset: she says it is too dark. Does nothing while someone is already talking. */
        tooDark() {
            if (dialogue.active) return;
            say(TOO_DARK[s.darkLine % TOO_DARK.length]);
            s.darkLine += 1;
        },
        /** She sleeps: the next morning begins at sunrise, with everything she did kept. */
        sleep() {
            clock.nextDay(SUNRISE);
            s.duskSaid = false;
        }
    };
}
