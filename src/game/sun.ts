// The sun over the street, from the day's clock: where the light comes from, and whether there is any. Drawing is in `draw.ts`.
import { quantizeLight, sunLight, type Light } from "@ragtechdev/pixel-sprites";
import { DARK, SUNRISE, SUNSET } from "../content/ch1/opening/clock.ts";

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

/** A colour laid over the outdoors: red, green and blue (0 to 255) and how strongly (0 to 1). */
export interface Tint {
    readonly r: number;
    readonly g: number;
    readonly b: number;
    readonly a: number;
}

/**
 * How the day reads in the light, as in Minecraft: dawn pink-gold, morning clear and warm, midday plain, afternoon amber, evening
 * orange going to violet, night deep blue. The hour is between these marks and the colour slides from one to the next.
 */
const SKY: readonly (Tint & { readonly hour: number })[] = [
    { hour: SUNRISE, r: 255, g: 170, b: 120, a: 0.22 },
    { hour: 8, r: 255, g: 220, b: 160, a: 0.1 },
    { hour: 11, r: 255, g: 255, b: 255, a: 0 },
    { hour: 14, r: 255, g: 255, b: 255, a: 0 },
    { hour: 16, r: 255, g: 200, b: 120, a: 0.1 },
    { hour: 17.5, r: 255, g: 150, b: 70, a: 0.2 },
    { hour: 18.5, r: 110, g: 70, b: 140, a: 0.36 },
    { hour: SUNSET, r: 36, g: 28, b: 58, a: 0.5 },
    { hour: DARK, r: 14, g: 12, b: 34, a: 0.68 }
];

/** Strength is kept to steps, so the light changes in small jumps like the shadows do, not as a smooth fade. */
const TINT_STEPS = 25;

/** The colour over the street at an hour of the day. Before sunrise it is the dawn colour; after sunset, the night. */
export function skyTint(hour: number): Tint {
    const first = SKY[0];
    const last = SKY[SKY.length - 1];
    if (hour <= first.hour) return { r: first.r, g: first.g, b: first.b, a: Math.round(first.a * TINT_STEPS) / TINT_STEPS };
    if (hour >= last.hour) return { r: last.r, g: last.g, b: last.b, a: Math.round(last.a * TINT_STEPS) / TINT_STEPS };
    const i = SKY.findIndex((k) => k.hour > hour);
    const from = SKY[i - 1];
    const to = SKY[i];
    const f = (hour - from.hour) / (to.hour - from.hour);
    const mix = (x: number, y: number) => x + (y - x) * f;
    return {
        r: Math.round(mix(from.r, to.r)),
        g: Math.round(mix(from.g, to.g)),
        b: Math.round(mix(from.b, to.b)),
        a: Math.round(mix(from.a, to.a) * TINT_STEPS) / TINT_STEPS
    };
}
