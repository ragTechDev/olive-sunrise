import { el, type Component } from "./dom.ts";
import { contactsView } from "./view.ts";
import "./ContactsSheet.css";

/**
 * The contact list on Nour's phone, opened over the picture (C, a tap on the phone, or by choice when someone swaps numbers with her): a
 * phone screen with a status bar, a title, and a row for each person with a round initial. Calling comes in later chapters. A, B or a click shuts it.
 */
export function ContactsSheet(parent: HTMLElement): Component {
    const root = el("aside", "contacts-sheet", parent);
    root.hidden = true;
    root.setAttribute("role", "dialog");
    el("span", "contacts-sheet__notch", root);
    const body = el("div", "contacts-sheet__screen", root);
    el("span", "contacts-sheet__home", root);
    let shown = "";
    return {
        root,
        update(story) {
            const view = contactsView(story);
            root.hidden = !view.open;
            const key = JSON.stringify(view);
            if (!view.open || key === shown) return;
            shown = key;
            root.setAttribute("aria-label", view.title);
            body.replaceChildren();
            const bar = el("div", "contacts-sheet__bar", body);
            el("span", "contacts-sheet__time", bar).textContent = view.time;
            el("span", "contacts-sheet__battery", bar).textContent = String(view.battery);
            el("h2", "contacts-sheet__title", body).textContent = view.title;
            const list = el("ul", "contacts-sheet__list", body);
            if (view.entries.length === 0) el("li", "contacts-sheet__empty", list).textContent = view.empty;
            for (const entry of view.entries) {
                const row = el("li", "contacts-sheet__entry", list);
                el("span", "contacts-sheet__initial", row).textContent = entry.name.slice(0, 1);
                const text = el("span", "contacts-sheet__text", row);
                el("span", "contacts-sheet__name", text).textContent = entry.name;
                el("span", "contacts-sheet__number", text).textContent = entry.number;
                el("span", "contacts-sheet__note", text).textContent = entry.note;
                el("span", "contacts-sheet__dial", row).textContent = "\u260E";
            }
            el("p", "contacts-sheet__call", body).textContent = view.call;
            el("p", "contacts-sheet__keys", body).textContent = view.keys;
            root.onclick = () => story.closeContacts();
        }
    };
}
