// The opening, the light: dusk, the dark that turns every action down, and sleeping in the family tent. See docs/systems/day-clock.md.
import { DARK, SUNRISE, SUNSET } from "../../../../systems/day-clock/tuning.ts";
import * as dayClockTextEn from "../../../../systems/day-clock/text.ts";
import type { StoryContext } from "../../../../story/context.ts";
import { sleepOff } from "../../../../systems/stamina/rules.ts";
import { words } from "../../../../i18n/index.ts";

const dayClockText = words(dayClockTextEn);

export function dayStep({ s, dialogue, clock, say }: StoryContext, cannotSleep: () => boolean) {
    /** Wholly dark: the clock holds, and she can only use the map, walk, and lie down. */
    const night = () => clock.hour >= DARK;
    return {
        night,
        /** Run every frame: as the sun sets, Nour thinks it is time to go back (once, and never over the opening scene). */
        tick() {
            if (s.duskSaid || s.phase === "tent" || dialogue.active || clock.hour < SUNSET) return;
            s.duskSaid = true;
            say(dayClockText.DUSK_LINES);
        },
        /** She tries something after sunset: she says it is too dark. Does nothing while someone is already talking. */
        tooDark() {
            if (dialogue.active) return;
            say(dayClockText.TOO_DARK[s.darkLine % dayClockText.TOO_DARK.length]);
            s.darkLine += 1;
        },
        /** She uses the mattress: from sunset on she is asked whether to go to bed (Yes sleeps, No leaves her free); before that she says it is early. */
        layDown() {
            if (dialogue.active) return;
            if (clock.hour < SUNSET) return void say(dayClockText.NOT_SLEEPY);
            // She lies down with empty hands: whatever she holds goes in the box first.
            if (cannotSleep()) return;
            say(dayClockText.BED_ASK, () => {
                if (dialogue.picks[dialogue.picks.length - 1] === "sleep") s.bedtime = true;
            });
        },
        /** She sleeps: the next morning begins at sunrise, with everything she did kept. */
        sleep() {
            clock.nextDay(SUNRISE);
            sleepOff(s);
            s.duskSaid = false;
            s.bedtime = false;
        }
    };
}
