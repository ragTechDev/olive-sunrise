import type { Unlock } from "../places/index.ts";
import type { Errand, Page, Phase, Pick } from "./types.ts";

/** Everything Day 1 remembers. The steps in `ch1/day-1/` read and change it; `createStory` shows it to the rest of the game. */
export interface StoryState {
    phase: Phase;
    errand: Errand;
    /** The kettle just passed from one pair of hands to another, until the game has drawn it. */
    kettleHandoff: "huda" | "yousef" | undefined;
    mapOpen: boolean;
    unlocked: Unlock[];
    fatherEntering: boolean;
    fatherIn: boolean;
    pamphletOpen: boolean;
    newspaperWith: "mother" | "nour" | undefined;
    marked: boolean;
    trip: "camp" | "house" | undefined;
    cleared: number;
    parts: string[];
    pages: Page[];
    answer: Pick | undefined;
}

export const createState = (): StoryState => ({
    phase: "tent",
    errand: "ask",
    kettleHandoff: undefined,
    mapOpen: false,
    unlocked: ["start"],
    fatherEntering: false,
    fatherIn: false,
    pamphletOpen: false,
    newspaperWith: undefined,
    marked: false,
    trip: undefined,
    cleared: 0,
    parts: [],
    pages: [],
    answer: undefined
});
