// Dev-only: the world map sheet on its own, with the unlock keys as buttons, so the map can be iterated on without playing to it.
// Open http://localhost:5173/preview/map.html while `pnpm dev` runs; `?k=start,market` picks the keys to start with. Not part of the
// build (only index.html is), and it needs no story: it hands the sheet the little it reads.
import type { Travel, Unlock } from "../src/places/index.ts";
import { applyTheme } from "../src/theme.ts";
import { mountPaperFilters } from "../src/ui/paper.ts";
import { MapSheet } from "../src/ui/MapSheet.ts";
import type { Story } from "../src/story/index.ts";
import "@fontsource/macondo/latin-400.css";
import "@fontsource/vt323/latin-400.css";
import "../src/page.css";

const KEYS: readonly Unlock[] = ["start", "school", "market", "water", "orchard"];
const fromUrl = new URLSearchParams(location.search).get("k");
let unlocked = (fromUrl ? fromUrl.split(",") : ["start"]).filter((k): k is Unlock => (KEYS as readonly string[]).includes(k));

applyTheme(document.documentElement);
document.documentElement.style.setProperty("--scale", "4");
mountPaperFilters();
const hud = document.querySelector<HTMLElement>("#hud");
if (!hud) throw new Error("no #hud");

let cursor: Travel = "camp";
const sheet = MapSheet(hud);
// The arrows move the head here too, between the house and the camp.
addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") cursor = "house";
    if (e.key === "ArrowRight") cursor = "camp";
    show();
});
const show = () => {
    const stub = {
        mapOpen: true,
        unlocked,
        mapCursor: cursor,
        mapHere: "camp",
        pointMap: (p: Travel) => (cursor = p),
        chooseMap() {},
        markHouse() {},
        markCamp() {}
    } as unknown as Story;
    sheet.update(stub, performance.now());
    for (const b of bar.querySelectorAll("button")) b.setAttribute("aria-pressed", String(unlocked.includes(b.dataset.key as Unlock)));
    history.replaceState(null, "", `?k=${unlocked.join(",")}`);
};

// The keys, as toggles along the top. `start` is always on: it is what the game begins with.
const bar = document.createElement("div");
bar.style.cssText = "position:fixed;top:8px;left:8px;z-index:10;display:flex;gap:6px;font:14px system-ui";
for (const key of KEYS) {
    const b = document.createElement("button");
    b.textContent = key;
    b.dataset.key = key;
    b.disabled = key === "start";
    b.addEventListener("click", () => {
        unlocked = unlocked.includes(key) ? unlocked.filter((k) => k !== key) : [...unlocked, key];
        show();
    });
    bar.append(b);
}
document.body.append(bar);
if (!unlocked.includes("start")) unlocked = ["start", ...unlocked];
show();
