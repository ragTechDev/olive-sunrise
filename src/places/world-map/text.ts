// Words only: the names of the places on the big map, as Huda's sheet writes them. Edit freely; the map in `map.ts` uses them.
import type { Message } from "../../content/types.ts";

export const AREA_NAMES: Readonly<Record<"house" | "camp" | "school" | "market" | "orchard" | "shore", Message>> = {
    house: "Fig Lane",
    camp: "Tent City",
    school: "The school",
    market: "The market",
    orchard: "The orchard",
    shore: "The shore"
};
