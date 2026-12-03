import { el, type Component } from "./dom.ts";
import { createPaper, fitPaper } from "./paper.ts";
import "./paper.css";
import "./ControlsHint.css";

/** How long the controls stay up if nobody presses a key, in seconds. */
export const HINT_SECONDS = 12;

/**
 * The controls, on a small piece of paper at the top of the picture. It goes away at the first key, or after a few seconds, so the
 * picture is the whole screen.
 */
export function ControlsHint(parent: HTMLElement, target: Pick<Window, "addEventListener"> = window): Component {
    const root = el("p", "controls-hint", parent);
    fitPaper(createPaper(root, 73, { translucent: true }), root);
    const text = el("span", "controls-hint__text", root);
    text.textContent =
        "Arrow keys or WASD to walk · Z or Space to speak or clear · X to run · click the map icon or press M for the map · F for full screen";
    let begun = -1;
    let pressed = false;
    target.addEventListener("keydown", () => {
        pressed = true;
    });
    return {
        root,
        update(story, now) {
            if (begun < 0) begun = now;
            root.hidden = pressed || story.mapOpen || now - begun > HINT_SECONDS * 1000;
        }
    };
}
