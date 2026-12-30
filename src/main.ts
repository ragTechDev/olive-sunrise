import { attachKeyboard, start } from "@ragtechdev/pixel-engine/dom";
import { setFavicon } from "./favicon.ts";
import { createWorld } from "./world/index.ts";
import { choiceIn, createSaves, saveStatus } from "./saves.ts";
import { setPlayerChoice } from "./player/index.ts";
import { startFrom } from "./start.ts";
import { isTouch, touchScreen } from "./touch.ts";
import { fit as fitView, shortSideways } from "./fit.ts";
import { applyTheme } from "./theme.ts";
import { mountUi } from "./ui/index.ts";
import { mountPaperFilters } from "./ui/paper.ts";
import { CustomizeSheet } from "./ui/CustomizeSheet.ts";
import { runTitle } from "./title.ts";
import { fromTitle } from "./new-game.ts";
import { setLocale } from "./i18n/load.ts";
import { words } from "./i18n/index.ts";
import * as uiTextEn from "./ui/text.ts";
import "@fontsource/macondo/latin-400.css";
import "@fontsource/vt323/latin-400.css";
import "./page.css";

// One font and colour scheme for everything that is not pixel art (src/theme.ts).
applyTheme(document.documentElement);
setFavicon();

const canvas = document.querySelector<HTMLCanvasElement>("#game");
if (!canvas) throw new Error("index.html has no #game canvas");

// The words are read in one language (src/i18n/): it is chosen before anything is made, so the story and the boxes start in it. English, for
// now, loads nothing; the page's `lang` and `dir` follow it.
await setLocale();
canvas.setAttribute("aria-label", words(uiTextEn).CANVAS);

// The picture is rounded up, not down, so it covers the window: at most one zoomed pixel spills over the edge and is clipped, and no bare strip
// of page is left beside it. The zoom itself is the same in every room.
// The size is read from the box the page paints (`main`), not from `window.innerHeight`: on an iPhone the two differ (the toolbars, the notch, the
// home bar), and a picture sized by the second leaves a strip of page at the top and bottom.
const page = document.querySelector("main") ?? document.body;
const size = () => {
    const box = page.getBoundingClientRect();
    const win = { width: Math.round(box.width) || window.innerWidth, height: Math.round(box.height) || window.innerHeight };
    // A touch screen's zoom is read from the screen itself, which keeps still while the toolbars come and go (src/fit.ts). The page's layout
    // keys on the short screen's larger zoom (`data-zoom="short"`, TouchPad.css), not on the window's shape.
    const touch = touchScreen();
    if (shortSideways(win, touch)) document.documentElement.dataset.zoom = "short";
    else delete document.documentElement.dataset.zoom;
    return fitView(win, touch);
};
const params = new URLSearchParams(window.location.search);
// Ready-made stages (dev/stages/<chapter>/*.json, made by `pnpm stages`): `?stage=ch1/fig-lane` opens the game as Nour arrives in Fig Lane (docs/story/chapters/<chapter>/stages.md lists them all). Dev only: the
// build leaves them out.
const stages = (
    import.meta.env.DEV ? import.meta.glob("../dev/stages/*/*.json", { query: "?raw", import: "default", eager: true }) : {}
) as Record<string, string>;
// A link that says how to start skips the title scene (src/start.ts). The plain address opens on it (docs/systems/title-scene.md), and the game is
// made only once the player leaves it, so nothing plays or saves behind it.
const opening = startFrom(params, (name) => stages[`../dev/stages/${name}.json`] !== undefined);
const hud = document.querySelector<HTMLElement>("#hud") ?? document.body;
// Nour in the picture and her name in its words are the ones the auto save holds, read before the game is made (the defaults if it cannot be).
if (opening.kind === "title") {
    setPlayerChoice(choiceIn(window.localStorage, opening.slot));
    mountPaperFilters();
}
// New game from the title scene opens the customization screen (docs/systems/player-choice.md) over the gathering, and the opening starts once
// the player has pressed Begin (the choice already put in use by the screen). The save is erased only then: Back goes to the title scene again
// with the save as it was, so changing one's mind never loses a game.
const customize = (): Promise<boolean> =>
    new Promise((resolve) => {
        const sheet = CustomizeSheet(hud, {
            onConfirm: () => {
                sheet.destroy();
                resolve(true);
            },
            onBack: () => {
                sheet.destroy();
                resolve(false);
            },
            touch: isTouch()
        });
        sheet.focus();
    });
const titled =
    opening.kind === "title"
        ? await fromTitle({
              title: () => runTitle({ canvas, hud, page, size, touch: isTouch() }, saveStatus(window.localStorage)),
              customize,
              storage: window.localStorage,
              slot: opening.slot
          })
        : undefined;

let fit = size();
const world = createWorld(fit.view, isTouch);
// The sea's pictures are made just after the page first appears, not before it: the opening waits, in the dark, until they are all made, so its slow
// pan never stops for one. (Held now so that it waits from its very first moment.)
world.holdCamp();
attachKeyboard(window, world.game.input);

// Saved games (src/saves.ts): the game is kept as she plays and comes back where she left it. `?new` starts again; `?slot=name` opens a slot made
// from the console (`oliveSave.save("name")`), to test a stage without replaying the day.
const saves = createSaves(world, window.localStorage);
const stage = params.get("stage");
const stageText = stage ? stages[`../dev/stages/${stage}.json`] : undefined;
if (stage && !stageText && import.meta.env.DEV) {
    const names = Object.keys(stages).map((path) => path.replace("../dev/stages/", "").replace(/\.json$/, ""));
    console.warn(`No stage "${stage}". The stages that exist: ${names.join(", ")}.`);
}
if (opening.kind === "new") saves.clear();
else if (opening.kind === "stage") world.load(stages[`../dev/stages/${opening.stage}.json`]!);
// Continue on the title scene, or `?slot=name`; a new game from the title scene has nothing to load.
else if (titled !== "new") saves.load(opening.slot);
// The debug panel (docs/systems/debug-panel.md): dev only, and imported on demand so the build leaves it out.
if (import.meta.env.DEV) void import("./debug/DebugPanel.ts").then(({ mountDebugPanel }) => mountDebugPanel({ host: world, stages }, hud));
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
// The map flies to the centre of where its icon sits, so the page tells the game where that is.
world.setMapIconAt(() => {
    const icon = document.querySelector<HTMLElement>(".map-icon");
    const box = canvas.getBoundingClientRect();
    if (!icon || icon.hidden || !box.width) return undefined;
    const at = icon.getBoundingClientRect();
    return { x: (at.left + at.width / 2 - box.left) / box.width, y: (at.top + at.height / 2 - box.top) / box.height };
});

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
// The screen can turn without the window changing size: the zoom follows the screen (src/fit.ts).
window.screen.orientation?.addEventListener("change", () => window.setTimeout(refit, 120));
// The toolbars of a phone's browser come and go without a window resize: watch the box itself.
if (typeof ResizeObserver !== "undefined") new ResizeObserver(() => refit()).observe(page);
// A phone must never zoom the page: not by a pinch (iOS Safari ignores the viewport tag for it). The pad cancels the browser's own handling of
// touches on itself (TouchPad.ts), so tapping its arrows quickly is not a double tap to zoom.
const never = (event: Event) => event.preventDefault();
for (const type of ["gesturestart", "gesturechange", "gestureend"]) document.addEventListener(type, never);
// A pan is let through only inside a sheet that scrolls itself (`[data-scrolls]`, such as the customization screen), never on the page.
document.addEventListener(
    "touchmove",
    (event) => {
        if (!(event.target instanceof Element && event.target.closest("[data-scrolls]"))) event.preventDefault();
    },
    { passive: false }
);
document.addEventListener(
    "touchstart",
    (event) => {
        if (event.touches.length > 1) event.preventDefault();
    },
    { passive: false }
);

// The engine reads Esc as B, which already shuts whichever sheet is open (the contact book, her book, the pamphlet, the map, the bag), so Esc only
// has to open the settings when nothing is open. Shutting a sheet here too would leave B to run a frame later with nothing open: it keeps what she holds.
function escape() {
    const story = world.story;
    if (story.settings.open) story.backSettings();
    else if (!(story.notice || story.contactsOpen || story.bookOpen || story.pamphletOpen || story.mapOpen || story.panel))
        story.toggleSettings();
}

// M opens and closes the map once Nour has it; E keeps what she holds in her bag (B on the pad); I opens and closes the bag.
window.addEventListener("keydown", (event) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.code === "KeyM") world.story.toggleMap();
    else if (event.code === "KeyE") world.story.keepHeld();
    else if (event.code === "KeyI") world.story.toggleBag();
    else if (event.code === "KeyC") world.story.toggleContacts();
    else if (event.code === "Escape") escape();
});

// F toggles full screen, as in most PC games. The browser only allows it from a key press.
window.addEventListener("keydown", (event) => {
    if (event.code !== "KeyF" || event.repeat) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.();
});
