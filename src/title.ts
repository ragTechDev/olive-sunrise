// The title scene on the page (docs/systems/title-scene.md): its picture on the game's canvas, fitted to the window as the game is, and the sign
// and the buttons over it. Nothing of the game is made while it shows; it resolves when the player has chosen, and leaves the page as it found it.
import { paintTitle } from "./render/title.ts";
import { TitleScreen } from "./ui/TitleScreen.ts";
import { titleView } from "./ui/title-view.ts";
import type { SaveStatus } from "./saves.ts";
import { titleLayout, titleMenu, type TitleChoice } from "./systems/title/rules.ts";
import { createHandOver } from "./title-keys.ts";
import type { Ctx } from "./world/types.ts";

/** The zoom and the picture's size in game pixels, as `src/fit.ts` works them out for the window. */
export interface Fit {
    readonly scale: number;
    readonly view: { readonly width: number; readonly height: number };
}

export interface TitleHost {
    readonly canvas: HTMLCanvasElement;
    /** Where the words go, over the canvas. */
    readonly hud: HTMLElement;
    /** The fit for the window as it is now. */
    readonly size: () => Fit;
    /** The box to watch for a change of size (the page's `main`). */
    readonly page: Element;
    readonly touch: boolean;
}

/** The keys of the title scene's buttons, as the settings sheet's: the arrows or WASD move, Space, Z or Enter choose, Esc or X go back. */
const MOVES: Readonly<Record<string, "up" | "down" | "left" | "right">> = {
    ArrowUp: "up",
    KeyW: "up",
    ArrowDown: "down",
    KeyS: "down",
    ArrowLeft: "left",
    KeyA: "left",
    ArrowRight: "right",
    KeyD: "right"
};
const CHOOSE = ["Enter", "NumpadEnter", "Space", "KeyZ"];
const BACK = ["Escape", "KeyX"];

/** Shows the title scene until the player chooses to continue the auto save or to start a new game (`save` says what the auto save is). */
export function runTitle(host: TitleHost, save: SaveStatus): Promise<TitleChoice> {
    const { canvas, hud, page, touch } = host;
    const ctx = canvas.getContext("2d") as unknown as Ctx | null;
    if (!ctx) throw new Error("the canvas has no 2D context");
    canvas.setAttribute("aria-hidden", "true");
    let fit = host.size();
    const size = () => {
        canvas.width = fit.view.width;
        canvas.height = fit.view.height;
        canvas.style.width = `${fit.view.width * fit.scale}px`;
        canvas.style.height = `${fit.view.height * fit.scale}px`;
        document.documentElement.style.setProperty("--scale", String(fit.scale));
        (ctx as unknown as CanvasRenderingContext2D).imageSmoothingEnabled = false;
    };
    size();
    canvas.parentElement?.setAttribute("data-ready", "");

    return new Promise((resolve) => {
        const started = performance.now();
        let frame = 0;
        const draw = (now: number) => {
            paintTitle(ctx, fit.view, (now - started) / 1000);
            frame = requestAnimationFrame(draw);
        };
        frame = requestAnimationFrame(draw);

        const refit = () => {
            const next = host.size();
            if (next.scale === fit.scale && next.view.width === fit.view.width && next.view.height === fit.view.height) return;
            fit = next;
            size();
            screen.layout(titleLayout(fit.view));
        };
        let pending = 0;
        const onResize = () => {
            window.clearTimeout(pending);
            pending = window.setTimeout(refit, 120);
        };
        const onTurn = () => window.setTimeout(refit, 300);
        window.addEventListener("resize", onResize);
        window.addEventListener("orientationchange", onTurn);
        // The screen can turn without the window changing size: the zoom follows the screen (src/fit.ts).
        window.screen.orientation?.addEventListener("change", onTurn);
        const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(refit) : undefined;
        observer?.observe(page);

        const done = (chosen: TitleChoice) => {
            cancelAnimationFrame(frame);
            window.clearTimeout(pending);
            window.removeEventListener("resize", onResize);
            window.removeEventListener("orientationchange", onTurn);
            window.screen.orientation?.removeEventListener("change", onTurn);
            window.removeEventListener("keydown", onKey);
            window.removeEventListener("keyup", onKeyUp);
            window.removeEventListener("blur", onBlur);
            observer?.disconnect();
            screen.remove();
            canvas.removeAttribute("aria-hidden");
            resolve(chosen);
        };
        const menu = titleMenu(save);
        // A choice made with a key leaves once that key is released, so its keyup and auto-repeat stay here and never reach the game
        // (src/title-keys.ts); a click or a tap leaves at once.
        const handOver = createHandOver(() => done(menu.chosen!));
        const show = (key?: string) => {
            if (menu.chosen) return handOver.leave(key);
            screen.show(titleView(menu.view, touch));
        };
        const screen = TitleScreen(hud, (index) => {
            if (handOver.waiting) return;
            menu.choose(index);
            show();
        });
        // The layout is decided here, from the same view the picture is drawn for, never by a media query of its own.
        screen.layout(titleLayout(fit.view));
        const onKey = (event: KeyboardEvent) => {
            if (handOver.waiting) return event.preventDefault();
            if (event.ctrlKey || event.metaKey || event.altKey) return;
            const move = MOVES[event.code];
            if (move) menu.move(move);
            else if (CHOOSE.includes(event.code)) {
                if (!event.repeat) menu.choose();
            } else if (BACK.includes(event.code)) menu.back();
            else return;
            // The keys are the menu's: Enter and Space do not also press the focused button.
            event.preventDefault();
            show(event.code);
        };
        const onKeyUp = (event: KeyboardEvent) => {
            if (handOver.up(event.code)) event.preventDefault();
        };
        const onBlur = () => handOver.blur();
        window.addEventListener("keydown", onKey);
        window.addEventListener("keyup", onKeyUp);
        window.addEventListener("blur", onBlur);
        show();
    });
}
