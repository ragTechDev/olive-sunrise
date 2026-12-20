import { buildIcon } from "@ragtechdev/pixel-sprites";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import * as settingsTextEn from "../systems/settings/text.ts";
import type { Story } from "../story/index.ts";
import { el, type Component } from "./dom.ts";
import "./SettingsIcon.css";
import { words } from "../i18n/index.ts";

const settingsText = words(settingsTextEn);

/** A small cog in the top-left corner: click it (or press Esc) for the settings. It is always there, so a new game is never hard to find. */
export function SettingsIcon(parent: HTMLElement): Component {
    const root = el("button", "settings-icon", parent);
    root.type = "button";
    root.setAttribute("aria-label", settingsText.SETTINGS_OPEN_LABEL);
    root.title = settingsText.SETTINGS_OPEN_LABEL;
    const canvas = el("canvas", "settings-icon__image", root);
    const icon = buildIcon("cog");
    canvas.width = icon.width;
    canvas.height = icon.height;
    const ctx = canvas.getContext("2d");
    if (ctx) drawRaster(ctx, icon, 0, 0);
    let story: Story | undefined;
    root.addEventListener("click", () => {
        story?.toggleSettings();
        root.blur();
    });
    return {
        root,
        update(next) {
            story = next;
            root.hidden = next.settings.open;
        }
    };
}
