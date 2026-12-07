import { fitWindow } from "@ragtechdev/pixel-engine";
import { mapTileSize, TILE_SIZE } from "@ragtechdev/pixel-sprites";
import { attachKeyboard, start } from "@ragtechdev/pixel-engine/dom";
import { setFavicon } from "./favicon.ts";
import { createWorld } from "./game/index.ts";
import { AUTO, createSaves } from "./saves.ts";
import { isTouch } from "./touch.ts";
import { applyTheme } from "./theme.ts";
import { mountUi } from "./ui/index.ts";
import "@fontsource/macondo/latin-400.css";
import "@fontsource/vt323/latin-400.css";
import "./page.css";

// One font and colour scheme for everything that is not pixel art (src/theme.ts).
applyTheme(document.documentElement);
setFavicon();

const canvas = document.querySelector<HTMLCanvasElement>("#game");
if (!canvas) throw new Error("index.html has no #game canvas");

// Zoomed out so the world and its people are drawn about as small as in the studio demo: the picture is about sixteen tiles tall.
const TARGET_HEIGHT = 256;
// A room shorter than the picture would leave bands of bare ground above and below it, as a tall phone does in the yard. So the zoom grows until
// the picture is no taller than the room, as long as the picture stays this many pixels wide (about six tiles).
const MIN_VIEW_WIDTH = 96;
let world: ReturnType<typeof createWorld>;
// The picture is rounded up, not down, so it covers the window: at most one zoomed pixel spills over the edge and is clipped, and no bare strip
// of page is left beside it.
const cover = (win: { width: number; height: number }, scale: number) => ({
    scale,
    view: { width: Math.max(1, Math.ceil(win.width / scale)), height: Math.max(1, Math.ceil(win.height / scale)) }
});
const size = () => {
    const win = { width: window.innerWidth, height: window.innerHeight };
    const base = fitWindow(win, TARGET_HEIGHT);
    if (!world) return cover(win, base.scale);
    const room = mapTileSize(world.map()).height * TILE_SIZE;
    let { scale } = base;
    while (Math.ceil(win.height / scale) > room && Math.floor(win.width / (scale + 1)) >= MIN_VIEW_WIDTH) scale += 1;
    return cover(win, scale);
};
let fit = size();
world = createWorld(fit.view, isTouch);
// The sea's pictures are made just after the page first appears, not before it: the opening waits, in the dark, until they are all made, so its slow
// pan never stops for one. (Held now so that it waits from its very first moment.)
world.holdCamp();
attachKeyboard(window, world.game.input);

// Saved games (src/saves.ts): the game is kept as she plays and comes back where she left it. `?new` starts again; `?slot=name` opens a slot made
// from the console (`oliveSave.save("name")`), to test a stage without replaying the day.
const saves = createSaves(world, window.localStorage);
const params = new URLSearchParams(window.location.search);
// Ready-made stages (src/stages/*.json, made by `pnpm stages`): `?stage=fig-lane` opens the game as Nour arrives in Fig Lane.
const stages = import.meta.glob("./stages/*.json", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const stage = params.get("stage");
const stageText = stage ? stages[`./stages/${stage}.json`] : undefined;
if (params.has("new")) saves.clear();
else if (stageText) world.load(stageText);
else saves.load(params.get("slot") ?? AUTO);
let saveOff = false;
const keepSaved = () => void (saveOff || saves.save());
window.setInterval(keepSaved, 4000);
window.addEventListener("pagehide", keepSaved);
document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") keepSaved();
});
(window as unknown as { oliveSave: typeof saves }).oliveSave = saves;
// A new game from the settings: the save is erased, nothing saves again on the way out, and the page opens afresh.
world.onNewGame(() => {
    saveOff = true;
    saves.clear();
    window.location.assign(window.location.pathname);
});

// The game fills the window like a PC game: a whole-number zoom, and a view as large as the window holds at that zoom.
// While the opening pans over the camp, a finer canvas lies over the game's own, with a pixel for each on-screen pixel, so the pan glides
// instead of moving a whole game pixel at a time. It is hidden the rest of the time.
// A saved game may open in a room of another size than the first one.
fit = size();
world.resize(fit.view);
const overlay = document.createElement("canvas");
overlay.className = "opening-canvas";
overlay.setAttribute("aria-hidden", "true");
canvas.after(overlay);
let stop = () => {};
const run = () => {
    stop();
    document.documentElement.style.setProperty("--scale", String(fit.scale));
    const ratio = window.devicePixelRatio || 1;
    overlay.width = Math.round(fit.view.width * fit.scale * ratio);
    overlay.height = Math.round(fit.view.height * fit.scale * ratio);
    overlay.style.width = `${fit.view.width * fit.scale}px`;
    overlay.style.height = `${fit.view.height * fit.scale}px`;
    world.setOverlay(overlay, fit.scale * ratio);
    stop = start(world.game, canvas, { width: fit.view.width, height: fit.view.height, scale: fit.scale });
};
run();
// Once the first (dark) frame is up: the first picture of the sea, and then the rest between the browser's other work.
requestAnimationFrame(() => setTimeout(() => world.warmCamp(), 0));
canvas.parentElement?.setAttribute("data-ready", "");
mountUi(world.story, world.game.input);

const refit = () => {
    const next = size();
    if (next.scale === fit.scale && next.view.width === fit.view.width && next.view.height === fit.view.height) return;
    fit = next;
    world.resize(fit.view);
    run();
};
let pending = 0;
window.addEventListener("resize", () => {
    window.clearTimeout(pending);
    pending = window.setTimeout(refit, 120);
});
window.addEventListener("orientationchange", () => window.setTimeout(refit, 300));
// Going through a door brings a room of another size: refit to it.
let room = world.place();
const watchRoom = () => {
    if (world.place() !== room) {
        room = world.place();
        refit();
    }
    requestAnimationFrame(watchRoom);
};
requestAnimationFrame(watchRoom);

// A phone must never zoom the page: not by a pinch (iOS Safari ignores the viewport tag for it), and not by a double tap on the pad when a
// thumb taps up and down quickly. The pad's own pointer events are not touched; only the browser's gestures are cancelled.
const never = (event: Event) => event.preventDefault();
for (const type of ["gesturestart", "gesturechange", "gestureend"]) document.addEventListener(type, never);
document.addEventListener("touchmove", never, { passive: false });
document.addEventListener(
    "touchstart",
    (event) => {
        if (event.touches.length > 1) event.preventDefault();
    },
    { passive: false }
);
let lastTap = 0;
document.addEventListener(
    "touchend",
    (event) => {
        const now = event.timeStamp;
        if (now - lastTap < 350 && (event.target as Element | null)?.closest?.(".touch-pad")) event.preventDefault();
        lastTap = now;
    },
    { passive: false }
);

// M opens and closes the map once Nour has it; E keeps what she holds in her bag (B on the pad); I opens and closes the bag.
window.addEventListener("keydown", (event) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.code === "KeyM") world.story.toggleMap();
    else if (event.code === "KeyE") world.story.keepHeld();
    else if (event.code === "KeyI") world.story.toggleBag();
    else if (event.code === "KeyC") world.story.toggleContacts();
    else if (event.code === "Escape") world.story.settings.open ? world.story.backSettings() : world.story.toggleSettings();
});

// F toggles full screen, as in most PC games. The browser only allows it from a key press.
window.addEventListener("keydown", (event) => {
    if (event.code !== "KeyF" || event.repeat) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.();
});
