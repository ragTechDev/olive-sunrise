import { el, type Component } from "./dom.ts";
import { isTouch } from "../touch.ts";
import { createDialogueHint, dialogueView } from "./view.ts";
import { paintPortrait } from "./portraits.ts";
import { paintHeart } from "./PortraitHeart.ts";
import { createPaper, fitPaper } from "./paper.ts";
import "./paper.css";
import "./DialogueBox.css";

/**
 * The box at the foot of the picture: who is speaking, what they have said so far and, at a choice, the answers. Crumpled cream paper,
 * outlined by hand with olive leaves and olives at its corners, and dark brown ink.
 */
export function DialogueBox(parent: HTMLElement): Component {
    const root = el("div", "dialogue-box", parent);
    root.hidden = true;
    // The speaker's portrait stands on the box with a row of hearts beside it, made before the paper so its foot just tucks under the border.
    const figure = el("div", "dialogue-box__figure", root);
    const portrait = el("canvas", "dialogue-box__portrait", figure);
    portrait.setAttribute("aria-hidden", "true");
    // Hearts to the right of the portrait: one empty heart at the first conversation, then more are added as each fills (five at most).
    const hearts = el("div", "dialogue-box__hearts", figure);
    hearts.setAttribute("aria-hidden", "true");
    const heartCanvases = [0, 1, 2, 3, 4].map(() => el("canvas", "dialogue-box__heart", hearts));
    let heartShown = "";
    let shown = "";
    fitPaper(createPaper(root, 11, { olives: "corners" }), root);
    const who = el("p", "dialogue-box__who", root);
    const said = el("p", "dialogue-box__said", root);
    const choices = el("ol", "dialogue-box__choices", root);
    // For the first few boxes, a line at the foot says which key to press.
    const hint = el("p", "dialogue-box__hint", root);
    const hints = createDialogueHint();
    return {
        root,
        update(story) {
            const view = dialogueView(story);
            root.hidden = !view.active;
            const press = hints.text(story, isTouch());
            hint.textContent = press;
            hint.hidden = press === "";
            if (!view.active) return;
            who.textContent = view.speaker;
            if (view.speaker !== shown) {
                shown = view.speaker;
                portrait.hidden = !paintPortrait(portrait, view.speaker);
                heartShown = "";
            }
            const wanted = portrait.hidden ? undefined : view.hearts;
            hearts.hidden = wanted === undefined;
            const key = wanted ? `${wanted.slots}:${wanted.full}` : "";
            if (wanted && key !== heartShown) {
                heartShown = key;
                heartCanvases.forEach((canvas, i) => {
                    canvas.hidden = i >= wanted.slots;
                    paintHeart(canvas, Math.max(0, Math.min(1, wanted.full - i)));
                });
            }
            said.textContent = view.text;
            choices.hidden = view.choices.length === 0;
            choices.replaceChildren(
                ...view.choices.map((choice) => {
                    const item = el("li", "dialogue-box__choice");
                    item.textContent = choice.label;
                    item.classList.toggle("dialogue-box__choice--on", choice.on);
                    return item;
                })
            );
        }
    };
}
