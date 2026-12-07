// The phone's date: a season and a day number instead of a calendar date. Words only; the rules that read them are in `src/ui/view.ts`.

/** The seasons, in the order they come round. Chapter 1 is spring. */
export const SEASONS = ["Spring", "Summer", "Autumn", "Winter"] as const;
/** Days in each season (docs/systems/day-clock.md); the demo never leaves the first. */
export const DAYS_PER_SEASON = 28;
/** What the weather is like in each season: the weather will follow this (Day 4's rain is a spring one). */
export const WEATHER: Readonly<Record<(typeof SEASONS)[number], string>> = {
    Spring: "mild, with rain now and then",
    Summer: "hot and dry",
    Autumn: "windy, with the first rains",
    Winter: "cold and wet"
};
