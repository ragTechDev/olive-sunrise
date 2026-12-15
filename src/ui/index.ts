import type { Input } from "@ragtechdev/pixel-engine";
import type { Story } from "../story/index.ts";
import type { Component } from "./dom.ts";
import "./HudColumn.css";
import { el } from "./dom.ts";
import { mountPaperFilters } from "./paper.ts";
import { DialogueBox } from "./DialogueBox.ts";
import { MapIcon } from "./MapIcon.ts";
import { MapSheet } from "./MapSheet.ts";
import { NotebookNote } from "./NotebookNote.ts";
import { PamphletSheet } from "./PamphletSheet.ts";
import { BookSheet } from "./BookSheet.ts";
import { ContactsSheet } from "./ContactsSheet.ts";
import { PhonePanel } from "./PhonePanel.ts";
import { WalletRow } from "./WalletRow.ts";
import { BagRow } from "./BagRow.ts";
import { InventoryPanel } from "./InventoryPanel.ts";
import { KeepTip } from "./KeepTip.ts";
import { SettingsIcon } from "./SettingsIcon.ts";
import { SettingsSheet } from "./SettingsSheet.ts";
import { SkipHint } from "./SkipHint.ts";
import { StaminaMeter } from "./StaminaMeter.ts";
import { TouchPad } from "./TouchPad.ts";

/**
 * The words on screen, as one component each over the canvas: the quest line, the dialogue box and a notebook page.
 * They are HTML, not drawn on the canvas, so the text stays sharp at any zoom and a screen reader can read it. They only read the story,
 * and take their font and colours from the theme (src/theme.ts). Given the game's input, it also adds the touch buttons for phones and
 * tablets. Returns a function that stops them.
 */
export function mountUi(story: Story, input?: Input, root = document.querySelector<HTMLElement>("#hud")): () => void {
    if (!root) throw new Error("index.html has no #hud");
    mountPaperFilters();
    const column = el("div", "hud-column", root);
    // Top right: the coins, then the map (once Huda has given it) beside them.
    const corner = el("div", "hud-corner", root);
    const components: Component[] = [
        StaminaMeter(column),
        BagRow(column),
        DialogueBox(root),
        PhonePanel(root),
        WalletRow(corner),
        MapIcon(corner),
        NotebookNote(root),
        MapSheet(root),
        PamphletSheet(root),
        BookSheet(root),
        ContactsSheet(root),
        SettingsIcon(root),
        SettingsSheet(root),
        InventoryPanel(root),
        KeepTip(root),
        SkipHint(root)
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
