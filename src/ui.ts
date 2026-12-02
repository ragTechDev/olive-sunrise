import { PARTS_GOAL, type Story } from "./story.ts";

/** Seconds a new notebook page stays on screen. */
const PAGE_SECONDS = 7;

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string, parent: HTMLElement): HTMLElementTagNameMap[K] => {
    const node = document.createElement(tag);
    node.className = className;
    parent.append(node);
    return node;
};

/**
 * The words on screen: the quest line, the parts tracker, the dialogue box and a notebook page when one is added. They are HTML over the
 * canvas, not drawn on it, so the text stays sharp at any zoom and a screen reader can read it. It only reads the story.
 */
export function mountUi(story: Story, root = document.querySelector<HTMLElement>("#hud")): () => void {
    if (!root) throw new Error("index.html has no #hud");
    const quest = el("p", "quest", root);
    quest.setAttribute("role", "status");
    const parts = el("ul", "parts", root);
    parts.setAttribute("aria-label", "Parts for the computer");
    const slots = Array.from({ length: PARTS_GOAL }, () => el("li", "slot", parts));
    const talk = el("div", "talk", root);
    talk.hidden = true;
    const who = el("p", "who", talk);
    const said = el("p", "said", talk);
    const choices = el("ol", "choices", talk);
    const note = el("aside", "note", root);
    note.hidden = true;
    note.setAttribute("role", "status");

    let seenPages = 0;
    let pageUntil = 0;
    let frame = 0;

    const draw = (now: number) => {
        const { dialogue } = story;
        quest.textContent = story.quest;
        quest.hidden = story.quest === "";
        parts.hidden = story.phase !== "parts";
        slots.forEach((slot, i) => {
            const part = story.parts[i];
            slot.textContent = part ?? "";
            slot.classList.toggle("have", part !== undefined);
        });
        parts.setAttribute("data-count", `${story.parts.length} of ${PARTS_GOAL}`);

        talk.hidden = !dialogue.active;
        if (dialogue.active) {
            who.textContent = dialogue.line?.speaker ?? "";
            said.textContent = dialogue.shown;
            const list = dialogue.line?.choices ?? [];
            const showChoices = dialogue.complete && list.length > 0;
            choices.hidden = !showChoices;
            choices.replaceChildren(
                ...(showChoices
                    ? list.map((choice, i) => {
                          const item = document.createElement("li");
                          item.textContent = choice.label;
                          item.classList.toggle("on", i === dialogue.choice);
                          return item;
                      })
                    : [])
            );
        }

        if (story.pages.length > seenPages) {
            seenPages = story.pages.length;
            pageUntil = now + PAGE_SECONDS * 1000;
        }
        const latest = story.pages[story.pages.length - 1];
        note.hidden = !latest || now > pageUntil;
        if (latest && !note.hidden) note.textContent = `Notebook. ${latest.text}`;
        frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
}
