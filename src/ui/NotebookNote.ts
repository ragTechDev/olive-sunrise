import { el, type Component } from "./dom.ts";
import { createNoteTimer, noteText } from "./view.ts";
import "./NotebookNote.css";

/** A page of Nour's notebook, on paper, for a few seconds after it is added. */
export function NotebookNote(parent: HTMLElement): Component {
    const root = el("aside", "notebook-note", parent);
    root.hidden = true;
    root.setAttribute("role", "status");
    const timer = createNoteTimer();
    return {
        root,
        update(story, now) {
            const latest = story.pages[story.pages.length - 1];
            root.hidden = !timer.visible(story.pages.length, now) || !latest;
            if (latest && !root.hidden) root.textContent = noteText(latest.text);
        }
    };
}
