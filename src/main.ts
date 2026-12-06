import { fitWindow } from "@ragtechdev/pixel-engine";
import { attachKeyboard, start } from "@ragtechdev/pixel-engine/dom";
import { setFavicon } from "./favicon.ts";
import { createWorld } from "./game/index.ts";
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
const size = () => fitWindow({ width: window.innerWidth, height: window.innerHeight }, TARGET_HEIGHT);
let fit = size();
const world = createWorld(fit.view, isTouch);
// The sea's pictures are made just after the page first appears, not before it: the opening waits, in the dark, until they are all made, so its slow
// pan never stops for one. (Held now so that it waits from its very first moment.)
world.holdCamp();
attachKeyboard(window, world.game.input);

// The game fills the window like a PC game: a whole-number zoom, and a view as large as the window holds at that zoom.
// While the opening pans over the camp, a finer canvas lies over the game's own, with a pixel for each on-screen pixel, so the pan glides
// instead of moving a whole game pixel at a time. It is hidden the rest of the time.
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

let pending = 0;
window.addEventListener("resize", () => {
    window.clearTimeout(pending);
    pending = window.setTimeout(() => {
        fit = size();
        world.resize(fit.view);
        run();
    }, 120);
});

// M opens and closes the map once Nour has it.
window.addEventListener("keydown", (event) => {
    if (event.code === "KeyM" && !event.repeat) world.story.toggleMap();
});

// F toggles full screen, as in most PC games. The browser only allows it from a key press.
window.addEventListener("keydown", (event) => {
    if (event.code !== "KeyF" || event.repeat) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.();
});
