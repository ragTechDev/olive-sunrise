// Dev-only: the customization screen on its own (docs/systems/player-choice.md), so it can be iterated on without the title scene. Open
// http://localhost:5173/preview/customize.html while `pnpm dev` runs. `?touch` zooms as a phone does held sideways; `?grid` shows every
// option of every row on Nour instead, side by side, for the designer. Not part of the build (only index.html is).
import { avatarFrame } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { fit } from "../src/fit.ts";
import { DEFAULT_PICK, LOOK_ROWS, lookOf, pickOf, playerChoice, type PlayerChoice } from "../src/player/index.ts";
import * as playerText from "../src/player/text.ts";
import { applyTheme } from "../src/theme.ts";
import { isTouch } from "../src/touch.ts";
import { CustomizeSheet } from "../src/ui/CustomizeSheet.ts";
import { mountPaperFilters } from "../src/ui/paper.ts";
import "@fontsource/macondo/latin-400.css";
import "@fontsource/vt323/latin-400.css";
import "../src/page.css";

const params = new URLSearchParams(location.search);
applyTheme(document.documentElement);
const zoom = () => {
    const win = { width: innerWidth, height: innerHeight };
    const phone = (params.has("touch") || isTouch()) && win.width > win.height;
    document.documentElement.style.setProperty("--scale", String(fit(win, phone).scale));
};
zoom();
addEventListener("resize", zoom);
mountPaperFilters();
const hud = document.querySelector<HTMLElement>("#hud");
if (!hud) throw new Error("no #hud");

// What the screen hands back, along the top, so a reviewer sees Begin and Back work.
const bar = document.createElement("output");
bar.style.cssText =
    "position:fixed;top:4px;left:4px;z-index:10;font:12px ui-monospace,monospace;color:#fff8;max-width:98vw;white-space:pre-wrap";
document.body.append(bar);
// The look is shown as the option of each row it was made from, to keep the line short.
const said = (what: string, choice?: PlayerChoice) =>
    (bar.textContent = choice
        ? `${what}: name ${JSON.stringify(choice.name ?? "(default)")}, camp ${JSON.stringify(choice.camp ?? "(default)")}, look ${Object.values(pickOf(choice.look)).join(" ")}`
        : what);

if (params.has("grid")) {
    const px = Number(params.get("px")) || 3;
    // Every option of every row, on her default look, at four pixels to a pixel.
    const grid = document.createElement("div");
    grid.style.cssText =
        "position:absolute;inset:0;overflow:auto;padding:24px;color:var(--page-ink);font:16px var(--font);background:var(--page)";
    for (const row of LOOK_ROWS) {
        const line = document.createElement("div");
        line.style.cssText = "display:flex;flex-wrap:wrap;align-items:end;gap:14px;margin:0 0 10px";
        const name = document.createElement("div");
        name.style.cssText = "width:110px;align-self:center";
        name.textContent = playerText.ROWS[row.id];
        line.append(name);
        for (const option of row.options) {
            const look = lookOf({ ...DEFAULT_PICK, [row.id]: option.id });
            const cell = document.createElement("figure");
            cell.style.cssText = "margin:0;display:flex;flex-direction:column;align-items:center;font-size:13px";
            const pair = document.createElement("div");
            pair.style.cssText = "display:flex;gap:2px";
            for (const facing of ["down", "right"] as const) {
                const raster = avatarFrame(look, facing);
                const canvas = document.createElement("canvas");
                canvas.width = 21;
                canvas.height = 25;
                canvas.style.cssText = `width:${21 * px}px;height:${25 * px}px;image-rendering:pixelated`;
                drawRaster(canvas.getContext("2d")!, raster, Math.floor((21 - raster.width) / 2), 25 - raster.height);
                pair.append(canvas);
            }
            const caption = document.createElement("figcaption");
            caption.textContent = playerText.OPTIONS[row.id][option.id] + (option === row.options[0] ? " *" : "");
            cell.append(pair, caption);
            line.append(cell);
        }
        grid.append(line);
    }
    hud.append(grid);
} else {
    const sheet = CustomizeSheet(hud, {
        onConfirm: (choice) => said("confirmed", choice ?? playerChoice()),
        onBack: () => said("back"),
        touch: params.has("touch") || isTouch()
    });
    sheet.focus();
}
