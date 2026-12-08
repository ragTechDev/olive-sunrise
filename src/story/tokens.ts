// Words that name the player are written with a token, so they follow whatever she is called (her name is a working name, and she will be
// customized): `{player}` becomes her name when a line is shown.
import { NOUR_NAME } from "../player/index.ts";
import type { Talk } from "../content/types.ts";

export const PLAYER_TOKEN = "{player}";

/** The words with the player's name put in. */
export const fill = (text: string, player: string = NOUR_NAME): string => text.split(PLAYER_TOKEN).join(player);

/** A line with its words filled. */
export const filled = <T extends Pick<Talk, "text">>(line: T, player?: string): T => ({ ...line, text: fill(line.text, player) });
