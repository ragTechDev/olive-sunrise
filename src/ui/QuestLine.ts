import { el, type Component } from "./dom.ts";
import "./QuestLine.css";

/** The line at the top of the picture that says what to do next. */
export function QuestLine(parent: HTMLElement): Component {
    const root = el("p", "quest-line", parent);
    root.setAttribute("role", "status");
    return {
        root,
        update(story) {
            root.textContent = story.quest;
            root.hidden = story.quest === "";
        }
    };
}
