import { el } from "./dom.ts";
import type { TitleView } from "./title-view.ts";
import type { TitleLayout } from "../systems/title/rules.ts";
import { createPaper, fitPaper } from "./paper.ts";
import "./paper.css";
import "./TitleScreen.css";

export interface TitleScreen {
    readonly root: HTMLElement;
    show(view: TitleView): void;
    /**
     * Lays the sign and the buttons out over the picture: in a wide, short window in a column just left of the gathering, otherwise the sign at
     * the top and the buttons just under the gathering, as `titleLayout` works out from the same view the picture is drawn for.
     */
    layout(at: TitleLayout): void;
    remove(): void;
}

/**
 * The words of the title scene over its picture: the hand-made sign, on the game's paper with olive sprigs in its corners, and the buttons under
 * it. HTML, so the sign stays sharp at any zoom and a screen reader reads it as the page's heading. `choose` is called with the button's index
 * on a click or a tap; the keys are the caller's.
 */
export function TitleScreen(parent: HTMLElement, choose: (index: number) => void): TitleScreen {
    const root = el("section", "title-screen", parent);
    const head = el("div", "title-screen__head", root);
    const sign = el("div", "title-screen__sign", head);
    const stopSign = fitPaper(createPaper(sign, 61, { olives: "corners" }), sign);
    const heading = el("h1", "title-screen__name", sign);
    const menu = el("div", "title-screen__menu", head);
    const message = el("p", "title-screen__message", menu);
    message.setAttribute("role", "status");
    const keys = el("p", "title-screen__keys", root);
    const ask = el("div", "title-screen__ask", root);
    ask.setAttribute("role", "alertdialog");
    ask.hidden = true;
    const stopAsk = fitPaper(createPaper(ask, 47), ask);
    const askBody = el("div", "title-screen__ask-body", ask);
    let shown = "";
    return {
        root,
        show(view) {
            const key = JSON.stringify(view);
            if (key === shown) return;
            shown = key;
            heading.textContent = view.sign;
            root.setAttribute("aria-label", view.picture);
            keys.textContent = view.keys;
            message.textContent = view.message;
            message.hidden = !view.message;
            const buttons = (into: HTMLElement, at: Element | null) =>
                view.options.map((option, i) => {
                    const button = el("button", "title-screen__option", into);
                    if (at) into.insertBefore(button, at);
                    button.type = "button";
                    button.textContent = option.label;
                    button.disabled = option.off === true;
                    button.classList.toggle("title-screen__option--on", option.on);
                    button.addEventListener("click", () => choose(i));
                    return button;
                });
            for (const old of menu.querySelectorAll("button")) old.remove();
            askBody.replaceChildren();
            ask.hidden = !view.question;
            menu.hidden = !!view.question;
            let made: HTMLButtonElement[];
            if (view.question) {
                el("p", "title-screen__question", askBody).textContent = view.question;
                made = buttons(askBody, null);
            } else made = buttons(menu, message);
            // The keyboard's cursor and the browser's focus are the same button, so Enter and a screen reader agree with what is lit.
            made.find((_, i) => view.options[i]!.on)?.focus({ preventScroll: true });
        },
        layout(at) {
            root.toggleAttribute("data-wide", at.wide);
            root.style.setProperty("--feet", String(at.feet));
            root.style.setProperty("--column-end", String(at.columnEnd));
            root.style.setProperty("--middle", String(at.middle));
        },
        remove() {
            stopSign();
            stopAsk();
            root.remove();
        }
    };
}
