import * as textEn from "./text.ts";
import { drawRaster } from "@ragtechdev/pixel-sprites/canvas";
import { buildIcon, trimRaster } from "@ragtechdev/pixel-sprites";
import { isTouch } from "../touch.ts";
import { byInput } from "../story/tokens.ts";
import { el, type Component } from "./dom.ts";
import { createPaper, fitPaper } from "./paper.ts";
import { thingRaster } from "./thing.ts";
import "./paper.css";
import "./NoticeModal.css";
import { words } from "../i18n/index.ts";

const text = words(textEn);

/** The picture on a card: the map's own icon, or the picture of a thing she can carry. */
const pictureOf = (icon: string) => (icon === "map" ? buildIcon("willage_map") : trimRaster(thingRaster(icon)));

/**
 * A card in the middle of the screen for something received or unlocked (docs/systems/notice.md): a picture, a title and a line, on the
 * same paper as the dialogue box, with no speaker and no portrait. Clicking it (or A or B) puts it away; it acts on the story only to close.
 */
export function NoticeModal(parent: HTMLElement): Component {
    const root = el("aside", "notice-modal", parent);
    root.hidden = true;
    root.setAttribute("role", "dialog");
    fitPaper(createPaper(root, 52), root);
    const stage = el("div", "notice-modal__stage", root);
    el("div", "notice-modal__burst", stage);
    const picture = el("canvas", "notice-modal__picture", stage);
    const title = el("h2", "notice-modal__title", root);
    // The ribbon is drawn in one layer (with its outline) and the name is laid over it in another, so the outline never touches the letters.
    const ribbon = el("div", "notice-modal__ribbon", root);
    const name = el("p", "notice-modal__item", ribbon);
    const strip = el("span", "notice-modal__strip", name);
    const label = el("span", "notice-modal__label", ribbon);
    const line = el("p", "notice-modal__text", root);
    const hint = el("p", "notice-modal__hint", root);
    let story: import("../story/index.ts").Story | undefined;
    let shown: unknown;
    root.addEventListener("click", () => story?.closeNotice());
    return {
        root,
        update(next) {
            story = next;
            const notice = next.notice;
            root.hidden = !notice;
            if (!notice || notice === shown) return;
            shown = notice;
            title.textContent = notice.title;
            line.textContent = notice.text ?? "";
            line.hidden = !notice.text;
            root.setAttribute("aria-label", notice.item ? `${notice.title} ${notice.item}` : notice.title);
            // A receipt shows what she was given on a ribbon, with a starburst glowing behind it.
            root.classList.toggle("notice-modal--item", notice.item !== undefined);
            strip.textContent = notice.item ?? "";
            label.textContent = notice.item ?? "";
            ribbon.hidden = !notice.item;
            stage.hidden = !notice.icon;
            if (notice.icon) {
                const raster = pictureOf(notice.icon);
                picture.width = raster.width;
                picture.height = raster.height;
                const ctx = picture.getContext("2d");
                ctx?.clearRect(0, 0, raster.width, raster.height);
                if (ctx) drawRaster(ctx, raster, 0, 0);
            }
            hint.textContent = byInput(text.NOTICE_CLOSE, isTouch());
        }
    };
}
