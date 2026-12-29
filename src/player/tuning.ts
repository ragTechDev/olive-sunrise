// The numbers of the player's choice (docs/systems/player-choice.md).

/** The longest name, in letters (code points), for Nour and for the camp. */
export const NAME_MAX = 16;

/** A name: letters of any script (Latin, Arabic), with spaces, apostrophes and hyphens only between them. */
export const NAME_PATTERN = /^[\p{L}\p{M}](?:[\p{L}\p{M} '’-]*[\p{L}\p{M}])?$/u;
