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

/** The sun at an hour of the day. After sunset the light stays where it set, low in the west, and casts nothing. */
export function sunAt(hour: number): Sun {
    const light = quantizeLight(sunLight(hour, { sunrise: SUNRISE, sunset: SUNSET, noonElevation: NOON_ELEVATION }), 10, 5);
    return { light, up: hour < SUNSET };
}
