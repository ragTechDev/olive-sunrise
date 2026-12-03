import { PARTS_GOAL } from "../story/index.ts";
import { el, type Component } from "./dom.ts";
import { partsView } from "./view.ts";
import { createPaper, fitPaper } from "./paper.ts";
import "./paper.css";
import "./PartsTracker.css";

/** A slot for each part the computer needs, filled in as the parts are found. It shows once the parts quest has begun. */
export function PartsTracker(parent: HTMLElement): Component {
    const root = el("ul", "parts-tracker", parent);
    root.setAttribute("aria-label", "Parts for the computer");
    fitPaper(createPaper(root, 57, { translucent: true, olives: "corners" }), root);
    const slots = Array.from({ length: PARTS_GOAL }, () => el("li", "parts-tracker__slot", root));
    return {
        root,
        update(story) {
            const view = partsView(story);
            root.hidden = !view.visible;
            view.slots.forEach((slot, i) => {
                slots[i].textContent = slot.text;
                slots[i].classList.toggle("parts-tracker__slot--have", slot.have);
            });
            root.setAttribute("data-count", view.summary);
        }
    };
}
