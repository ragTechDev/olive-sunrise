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

const size = () => fitWindow({ width: window.innerWidth, height: window.innerHeight });
let fit = size();
const world = createWorld(fit.view, isTouch);
attachKeyboard(window, world.game.input);

// The game fills the window like a PC game: a whole-number zoom, and a view as large as the window holds at that zoom.
let stop = () => {};
const run = () => {
    stop();
    document.documentElement.style.setProperty("--scale", String(fit.scale));
    stop = start(world.game, canvas, { width: fit.view.width, height: fit.view.height, scale: fit.scale });
};
run();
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

// Any key or press of the mouse or a finger ends the quiet pause at the start of the day.
const skip = () => world.story.skipOpening();
window.addEventListener("keydown", skip);
window.addEventListener("pointerdown", skip);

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
