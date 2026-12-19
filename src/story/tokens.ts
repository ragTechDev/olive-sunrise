// Words that name the player are written with a token, so they follow whatever she is called (her name is a working name, and she will be
// customized): `{player}` becomes her name when a line is shown. A message that takes numbers names its slots the same way (`{found} of
// {goal}`), and they are filled here, so the words themselves stay plain data.
import { NOUR_NAME } from "../player/index.ts";
import type { ByInput, Counted, Message, Talk } from "../content/types.ts";

export const PLAYER_TOKEN = "{player}";

/** Every slot a message may name besides `{player}`. A slot not listed is a typo, shown to the player as written (`test/text.test.mjs`). */
export const PARAMS = [
    "count",
    "found",
    "goal",
    "cleared",
    "price",
    "how",
    "seen",
    "missing",
    "extra",
    "tucked",
    "a",
    "b",
    "pieces",
    "day",
    "season",
    "date",
    "time",
    "battery",
    "coins",
    "used",
    "size",
    "things",
    "name"
] as const;

/** What fills the slots of a message, by name. */
export type Params = Readonly<Partial<Record<(typeof PARAMS)[number], string | number>>>;

/** The words with the player's name put in. */
export const fill = (text: string, player: string = NOUR_NAME): string => text.split(PLAYER_TOKEN).join(player);

/** A line with its words filled. */
export const filled = <T extends Pick<Talk, "text">>(line: T, player?: string): T => ({ ...line, text: fill(line.text, player) });

/** A message with its slots filled from `params`. `{player}` and any slot not given are left as written, for `fill` to do later. */
export const format = (text: Message, params: Params): string =>
    text.replace(/\{(\w+)\}/g, (slot, name: string) => {
        const value = params[name as keyof Params];
        return value === undefined ? slot : String(value);
    });

/** Lines of a conversation with the same slots filled in each. */
export const formatLines = <T extends Pick<Talk, "text">>(lines: readonly T[], params: Params): T[] =>
    lines.map((line) => ({ ...line, text: format(line.text, params) }));

/** The form of a counted message for `count`, with `{count}` filled: the language's plural rules pick the form, and `other` is the fallback. */
export const plural = (message: Counted, count: number, locale = "en"): string =>
    format(message[new Intl.PluralRules(locale).select(count)] ?? message.other, { count });

/** The words for the controls in use: a touch screen or a keyboard. */
export const byInput = <T>(message: ByInput<T>, touch: boolean): T => (touch ? message.touch : message.keys);
