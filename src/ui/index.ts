import type { Input } from "@ragtechdev/pixel-engine";
import type { Story } from "../story/index.ts";
import type { Component } from "./dom.ts";
import "./HudColumn.css";
import { el } from "./dom.ts";
import { ControlsHint } from "./ControlsHint.ts";
import { mountPaperFilters } from "./paper.ts";
import { DialogueBox } from "./DialogueBox.ts";
import { MapIcon } from "./MapIcon.ts";
import { MapSheet } from "./MapSheet.ts";
import { NotebookNote } from "./NotebookNote.ts";
import { PamphletSheet } from "./PamphletSheet.ts";
import { PartsTracker } from "./PartsTracker.ts";
import { QuestLine } from "./QuestLine.ts";
import { TitleCard } from "./TitleCard.ts";
import { TouchPad } from "./TouchPad.ts";

/**
 * The words on screen, as one component each over the canvas: the quest line, the parts tracker, the dialogue box and a notebook page.
 * They are HTML, not drawn on the canvas, so the text stays sharp at any zoom and a screen reader can read it. They only read the story,
 * and take their font and colours from the theme (src/theme.ts). Given the game's input, it also adds the touch buttons for phones and
 * tablets. Returns a function that stops them.
 */
export function mountUi(story: Story, input?: Input, root = document.querySelector<HTMLElement>("#hud")): () => void {
    if (!root) throw new Error("index.html has no #hud");
    mountPaperFilters();
    const column = el("div", "hud-column", root);
    const components: Component[] = [
        QuestLine(column),
        PartsTracker(column),
        DialogueBox(root),
        NotebookNote(root),
        MapSheet(root),
        PamphletSheet(root),
        MapIcon(root),
        ControlsHint(root),
        TitleCard(root)
    ];
    if (input) components.push(TouchPad(root, input));
    let frame = 0;
    const draw = (now: number) => {
        for (const component of components) component.update(story, now);
        frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => {
        cancelAnimationFrame(frame);
        for (const component of components) component.root.remove();
        column.remove();
    };
}
