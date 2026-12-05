// The sun over the street, from the day's clock: where the light comes from, and whether there is any. Drawing is in `draw.ts`.
import { quantizeLight, sunLight, type Light } from "@ragtechdev/pixel-sprites";
import { SUNRISE, SUNSET } from "../content/ch1/day-1/clock.ts";

export interface Sun {
    /** The light, snapped a little so the shadows already made are reused as it moves. */
    readonly light: Light;
    /** The sun is above the horizon: outdoors it casts shadows. After sunset it does not. */
    readonly up: boolean;
}

/** How high the sun stands at midday, in degrees: this far from the equator it never goes straight overhead. */
export const NOON_ELEVATION = 60;

/** How much of the sun's swing from east through south to west is used: 1 is the whole of it, due east at sunrise. */
const SWING = 0.6;
/** The lowest the sun is drawn, in degrees, so the longest shadow is about one and a half times the height. */
const LOWEST_ELEVATION = 28;

/** The sun at an hour of the day. After sunset the light stays where it set, low in the west, and casts nothing. */
export function sunAt(hour: number): Sun {
    const real = sunLight(hour, { sunrise: SUNRISE, sunset: SUNSET, noonElevation: NOON_ELEVATION });
    // Tuned for the picture: a sun due east or west at the horizon lays every shadow flat along the ground like a stripe, so the sun rises
    // a little to the south of east, sets a little south of west, and never sinks below a lowish angle while it is up.
    const tuned = { azimuth: 180 + (real.azimuth - 180) * SWING, elevation: Math.max(real.elevation, LOWEST_ELEVATION) };
    const light = quantizeLight(tuned, 10, 5);
    return { light, up: hour < SUNSET };
}
