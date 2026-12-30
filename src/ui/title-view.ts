// What the title scene shows over its picture (docs/systems/title-scene.md), worked out with no DOM so it is tested in Node.
import * as titleTextEn from "../systems/title/text.ts";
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

/** The title scene, with its one way in. */
export function titleView(touch: boolean): TitleView {
    const t = text();
    return {
        sign: t.TITLE_SIGN,
        picture: fill(t.TITLE_PICTURE),
        options: [{ label: t.TITLE_BEGIN, on: true }],
        message: "",
        question: "",
        keys: touch ? "" : t.TITLE_KEYS
    };
}
