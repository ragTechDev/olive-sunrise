// Words that name the player or the camp are written with a token, so they follow whatever the player chose (docs/systems/player-choice.md):
// `{player}` becomes her name and `{camp}` the tent city's when a line is shown. A message that takes numbers names its slots the same way (`{found} of
// {goal}`), and they are filled here, so the words themselves stay plain data.
import { NOUR_NAME, playerChoice } from "../player/index.ts";
import * as campText from "../places/camp/text.ts";
import { locale, t, words } from "../i18n/index.ts";
import type { ByInput, Counted, Message, Talk } from "../content/types.ts";

export const PLAYER_TOKEN = "{player}";
export const CAMP_TOKEN = "{camp}";

/** Every slot a message may name besides `{player}` and `{camp}`. A slot not listed is a typo, shown to the player as written (`test/text.test.mjs`). */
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
    "name",
    "row",
    "max"
] as const;

/** What fills the slots of a message, by name. */
export type Params = Readonly<Partial<Record<(typeof PARAMS)[number], string | number>>>;

/** The name the player chose for her, or else her name in the language in use (`src/npcs/names.<locale>.ts`), or the English. */
export const playerName = (): string => playerChoice().name ?? defaultPlayerName();

/** Her name when the player has chosen none: the name in the language in use, or the English. */
export const defaultPlayerName = (): string => t("npcs.names.NAMES.nour") ?? NOUR_NAME;

/** The name the player chose for the tent city, or else its name in the language in use (`src/places/camp/text.ts`). */
export const campName = (): string => playerChoice().camp ?? defaultCampName();

/** The tent city's name when the player has chosen none, in the language in use. */
export const defaultCampName = (): string => words(campText).NAME;

/**
 * The words with her name and the camp's put in. Both in one pass, so a name is never read again as words: whatever it holds stays plain text.
 */
export const fill = (text: string, player: string = playerName(), camp: string = campName()): string =>
    text.replace(/\{(player|camp)\}/g, (_, token: string) => (token === "player" ? player : camp));

/** A line with its words filled. */
export const filled = <T extends Pick<Talk, "text">>(line: T, player?: string): T => ({ ...line, text: fill(line.text, player) });

/**
 * A message with its slots filled from `params`, numbers written as the language in use writes them. `{player}`, `{camp}` and any slot not given
 * are left as written, for `fill` to do later.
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
