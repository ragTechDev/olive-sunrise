// Words that name the player are written with a token, so they follow whatever she is called (her name is a working name, and she will be
// customized): `{player}` becomes her name when a line is shown. A message that takes numbers names its slots the same way (`{found} of
// {goal}`), and they are filled here, so the words themselves stay plain data.
import { NOUR_NAME, playerChoice } from "../player/index.ts";
import { locale, t } from "../i18n/index.ts";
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

/** The name the player chose for her, or else her name in the language in use (`src/npcs/names.<locale>.ts`), or the English. */
export const playerName = (): string => playerChoice().name ?? t("npcs.names.NAMES.nour") ?? NOUR_NAME;

/** The words with the player's name put in. */
export const fill = (text: string, player: string = playerName()): string => text.split(PLAYER_TOKEN).join(player);

/** A line with its words filled. */
export const filled = <T extends Pick<Talk, "text">>(line: T, player?: string): T => ({ ...line, text: fill(line.text, player) });

/**
 * A message with its slots filled from `params`, numbers written as the language in use writes them. `{player}` and any slot not given are
 * left as written, for `fill` to do later.
 */
export const format = (text: Message, params: Params): string =>
    text.replace(/\{(\w+)\}/g, (slot, name: string) => {
        const value = params[name as keyof Params];
        return value === undefined ? slot : typeof value === "number" ? numberText(value) : value;
    });

/** A number as the language in use writes it, without grouping (`1200 coins`, as before). */
const numberText = (n: number): string => new Intl.NumberFormat(locale(), { useGrouping: false }).format(n);

/** Lines of a conversation with the same slots filled in each. */
export const formatLines = <T extends Pick<Talk, "text">>(lines: readonly T[], params: Params): T[] =>
    lines.map((line) => ({ ...line, text: format(line.text, params) }));

/** The form of a counted message for `count`, with `{count}` filled: the language's plural rules pick the form, and `other` is the fallback. */
export const plural = (message: Counted, count: number, at: string = locale()): string =>
    format(message[new Intl.PluralRules(at).select(count)] ?? message.other, { count });

/** The words for the controls in use: a touch screen or a keyboard. */
export const byInput = <T>(message: ByInput<T>, touch: boolean): T => (touch ? message.touch : message.keys);
