import { el, type Component } from "./dom.ts";
import { createPaper, fitPaper } from "./paper.ts";
import "./paper.css";
import "./QuestLine.css";

/** The note at the top of the picture that says what to do next: translucent paper edged with olive leaves, as wide as its words. */
export function QuestLine(parent: HTMLElement): Component {
    const root = el("p", "quest-line", parent);
    root.setAttribute("role", "status");
    fitPaper(createPaper(root, 41, { translucent: true, olives: "corners" }), root);
    const text = el("span", "quest-line__text", root);
    return {
        root,
        update(story) {
            text.textContent = story.quest;
            root.hidden = story.quest === "";
        }
    };
}
