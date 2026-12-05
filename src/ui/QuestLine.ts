import { el, type Component } from "./dom.ts";
import { createPaper, fitPaper } from "./paper.ts";
import "./paper.css";
import "./QuestLine.css";
import { createQuestCycle } from "./view.ts";

/**
 * The note at the top of the picture, translucent paper edged with olive leaves, as wide as its words. It stays hidden until Nour sets
 * out on her mission, then flashes the mission, and a few seconds later how to do it, and so on in turn.
 */
export function QuestLine(parent: HTMLElement): Component {
    const root = el("p", "quest-line", parent);
    root.setAttribute("role", "status");
    fitPaper(createPaper(root, 41, { translucent: true, olives: "corners" }), root);
    const text = el("span", "quest-line__text", root);
    const cycle = createQuestCycle();
    let flash = -1;
    return {
        root,
        update(story, now) {
            const shown = cycle.pick(story, now);
            text.textContent = shown.text;
            root.hidden = story.phase === "tent" || story.quest === "";
            if (shown.flash !== flash) {
                // Restarting the animation: take the class off, force a reflow, put it back.
                flash = shown.flash;
                text.classList.remove("quest-line__text--flash");
                void text.offsetWidth;
                text.classList.add("quest-line__text--flash");
            }
        }
    };
}
