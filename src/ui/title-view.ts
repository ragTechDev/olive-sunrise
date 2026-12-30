// What the title scene shows over its picture (docs/systems/title-scene.md), worked out with no DOM so it is tested in Node.
import * as titleTextEn from "../systems/title/text.ts";
import type { TitleMenuView, TitleOption } from "../systems/title/rules.ts";
import { words } from "../i18n/index.ts";
import { fill } from "../story/tokens.ts";

const text = () => words(titleTextEn);

export interface TitleView {
    readonly sign: string;
    /** What a screen reader hears for the picture behind. */
    readonly picture: string;
    /** The buttons, in order: which is under the cursor, and which cannot be chosen. */
    readonly options: readonly { readonly label: string; readonly on: boolean; readonly off?: boolean }[];
    /** A short line under the buttons (a save that could not be opened), or "". */
    readonly message: string;
    /** Asked before a save is erased, on a sheet of its own, or "" when nothing is asked. */
    readonly question: string;
    /** Which keys do what; none on a touch screen. */
    readonly keys: string;
}

/** The title scene's sign and buttons, as the menu stands. */
export function titleView(menu: TitleMenuView, touch: boolean): TitleView {
    const t = text();
    const labels: Record<TitleOption, string> = { continue: t.TITLE_CONTINUE, new: t.TITLE_NEW, no: t.TITLE_NO, yes: t.TITLE_YES };
    return {
        sign: t.TITLE_SIGN,
        picture: fill(t.TITLE_PICTURE),
        options: menu.options.map((o, i) => ({ label: labels[o], on: i === menu.cursor, off: menu.off.includes(o) })),
        message: menu.unreadable ? t.TITLE_UNREADABLE : "",
        question: menu.asking ? t.TITLE_SURE : "",
        keys: touch ? "" : t.TITLE_KEYS
    };
}
