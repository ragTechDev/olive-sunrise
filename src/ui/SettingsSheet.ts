import * as settingsTextEn from "../systems/settings/text.ts";
import { isTouch } from "../touch.ts";
import { getControls, setControls } from "./controls.ts";
import { el, type Component } from "./dom.ts";
import { createPaper, fitPaper } from "./paper.ts";
import { settingsView } from "./view.ts";
import "./paper.css";
import "./SettingsSheet.css";
import { words } from "../i18n/index.ts";

const settingsText = words(settingsTextEn);

/**
 * The settings sheet, over the picture while the game waits: a way back, and a new game that asks first. The arrows and A choose (the story
 * handles them), and a click or a tap on an option chooses it too.
 */
export function SettingsSheet(parent: HTMLElement): Component {
    const root = el("aside", "settings-sheet", parent);
    root.hidden = true;
    root.setAttribute("role", "dialog");
    fitPaper(createPaper(root, 47), root);
    const body = el("div", "settings-sheet__body", root);
    let shown = "";
    return {
        root,
        update(story) {
            const view = settingsView(story);
            root.hidden = !view.open;
            const key = JSON.stringify(view);
            if (!view.open || key === shown) return;
            shown = key;
            root.setAttribute("aria-label", view.title);
            body.replaceChildren();
            el("h2", "settings-sheet__title", body).textContent = view.title;
            el("p", "settings-sheet__note", body).textContent = view.note;
            if (view.question) el("p", "settings-sheet__question", body).textContent = view.question;
            view.options.forEach((option, i) => {
                const button = el("button", "settings-sheet__option", body);
                button.type = "button";
                button.textContent = option.label;
                button.classList.toggle("settings-sheet__option--on", option.on);
                button.addEventListener("click", () => story.chooseSettings(i));
            });
            // On a phone: swap the floating stick for the arrow pad and back.
            if (isTouch()) {
                const controls = el("button", "settings-sheet__option", body);
                controls.type = "button";
                const label = () =>
                    (controls.textContent = getControls() === "stick" ? settingsText.CONTROLS_STICK : settingsText.CONTROLS_PAD);
                label();
                controls.addEventListener("click", () => {
                    setControls(getControls() === "stick" ? "pad" : "stick");
                    label();
                });
            }
            el("p", "settings-sheet__keys", body).textContent = view.keys;
        }
    };
}
