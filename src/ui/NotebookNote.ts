import { el, type Component } from "./dom.ts";
import { createNoteTimer, noteText } from "./view.ts";
import { createPaper, fitPaper } from "./paper.ts";
import "./paper.css";
import "./NotebookNote.css";

/** A page of Nour's notebook, on paper, for a few seconds after it is added. */
export function NotebookNote(parent: HTMLElement): Component {
    const root = el("aside", "notebook-note", parent);
    root.hidden = true;
    root.setAttribute("role", "status");
    fitPaper(createPaper(root, 29), root);
    const text = el("p", "notebook-note__text", root);
    const timer = createNoteTimer();
    return {
        root,
        update(story, now) {
            const latest = story.pages[story.pages.length - 1];
            root.hidden = !timer.visible(story.pages.length, now) || !latest;
            if (latest && !root.hidden) text.textContent = noteText(latest.text);
        }
    };
}
