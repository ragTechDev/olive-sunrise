// Dev-only: the customization screen on its own (docs/systems/player-choice.md), so it can be iterated on without the title scene. Open
// http://localhost:5173/preview/customize.html while `pnpm dev` runs. `?touch` zooms as a touch screen does; `?grid` shows every
// value of every control instead, side by side, for the designer: on Nour, with her headscarf off for the hair and the clothes (so every value
// is open), and each gender's start at the top. Not part of the build (only index.html is).
import { avatarFrame } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { fit } from "../src/fit.ts";
import {
    allowedValues,
    controlApplies,
    DEFAULT_PICK,
    GENDERS,
    LOOK_CONTROLS,
    lookOf,
    playerChoice,
    startPick,
    type LookPick,
    type PlayerChoice
} from "../src/player/index.ts";
import * as playerText from "../src/player/text.ts";
import { applyTheme } from "../src/theme.ts";
import { isTouch, touchScreen } from "../src/touch.ts";
import { CustomizeSheet } from "../src/ui/CustomizeSheet.ts";
import { mountPaperFilters } from "../src/ui/paper.ts";
import "@fontsource/macondo/latin-400.css";
import "@fontsource/vt323/latin-400.css";
import "../src/page.css";

const params = new URLSearchParams(location.search);
applyTheme(document.documentElement);
const zoom = () => {
    const win = { width: innerWidth, height: innerHeight };
    // `?touch` on a desktop treats the window as the whole screen, as a phone's home-screen web app is.
    const touch = touchScreen() ?? (params.has("touch") ? { screen: win, landscape: win.width > win.height } : undefined);
    document.documentElement.style.setProperty("--scale", String(fit(win, touch).scale));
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
// The look is left out, to keep the line short: the picture shows it.
const said = (what: string, choice?: PlayerChoice) =>
    (bar.textContent = choice
        ? `${what}: name ${JSON.stringify(choice.name ?? "(default)")}, camp ${JSON.stringify(choice.camp ?? "(default)")}, gender ${choice.gender ?? "(default)"}`
        : what);

if (params.has("grid")) {
    const px = Number(params.get("px")) || 3;
    // Every value of every control, at `px` pixels to a pixel; * marks Nour's own.
    const grid = document.createElement("div");
    grid.style.cssText =
        "position:absolute;inset:0;overflow:auto;padding:24px;color:var(--page-ink);font:16px var(--font);background:var(--page)";
    const line = (label: string, cells: readonly { look: LookPick; caption: string }[]) => {
        const row = document.createElement("div");
        row.style.cssText = "display:flex;flex-wrap:wrap;align-items:end;gap:14px;margin:0 0 10px";
        const name = document.createElement("div");
        name.style.cssText = "width:110px;align-self:center";
        name.textContent = label;
        row.append(name);
        for (const { look, caption } of cells) {
            const cell = document.createElement("figure");
            cell.style.cssText = "margin:0;display:flex;flex-direction:column;align-items:center;font-size:13px";
            const pair = document.createElement("div");
            pair.style.cssText = "display:flex;gap:2px";
            for (const facing of ["down", "right"] as const) {
                const raster = avatarFrame(lookOf(look), facing);
                const canvas = document.createElement("canvas");
                canvas.width = 33;
                canvas.height = 26;
                canvas.style.cssText = `width:${33 * px}px;height:${26 * px}px;image-rendering:pixelated`;
                drawRaster(canvas.getContext("2d")!, raster, Math.floor((33 - raster.width) / 2), 26 - raster.height);
                pair.append(canvas);
            }
            const text = document.createElement("figcaption");
            text.textContent = caption;
            cell.append(pair, text);
            row.append(cell);
        }
        grid.append(row);
    };
    line(
        playerText.GENDER_LABEL,
        GENDERS.map((g) => ({ look: startPick(g), caption: playerText.GENDERS[g] }))
    );
    const uncovered: LookPick = { ...DEFAULT_PICK, scarf: "off" };
    for (const control of LOOK_CONTROLS) {
        const base = control.id === "scarfStyle" || control.id === "scarf" ? DEFAULT_PICK : uncovered;
        const values = control.id === "accessoryColor" ? control.values : allowedValues(base, control.id);
        const on = (value: string): LookPick => ({
            ...base,
            ...(control.id === "accessoryColor" ? { scarf: "on" } : {}),
            [control.id]: value
        });
        if (!values.some((v) => controlApplies(on(v), control.id))) continue;
        line(
            playerText.CONTROLS[control.id],
            values.map((v) => ({
                look: on(v),
                caption: (playerText.VALUES[control.id]?.[v] ?? v) + (v === DEFAULT_PICK[control.id] ? " *" : "")
            }))
        );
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
