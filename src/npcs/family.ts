// The player's family follows the player's choice of a headscarf (docs/systems/player-choice.md): beside a player without one, the mother
// and Lina go bareheaded too, with their own hair in the colour the player chose; beside Nour, or a player with one, they keep their own.
// Only the scarf and the hair change, never their clothes. The father and Rana never wear one, so they are left as they are, hair colour
// and all: only the mother and Lina follow the player's hair colour (#117).
import type { AvatarConfig } from "@ragtechdev/pixel-sprites";
import { playerLook } from "../player/index.ts";

/** What may hold bareheaded hair: the kit's ties, never a headscarf. */
export const TIES = ["hairtie", "scrunchie", "bow"] as const;
export type Tie = (typeof TIES)[number];

/** A family member's hair, for when they go without a headscarf: style and length only, as the colour is the player's, and a tie or none. */
export type FamilyHair = Pick<AvatarConfig, "frontHairStyle" | "hairLength" | "backHairStyle" | "hairDrape" | "hairTexture"> & {
    readonly hairAccessory?: Tie | "none";
};

/** Every field of `FamilyHair`, and the scarf's, taken off the covered look before the hair goes on, so none of its own can show through. */
const HAIR_FIELDS = [
    "frontHairStyle",
    "hairLength",
    "backHairStyle",
    "hairDrape",
    "hairTexture",
    "hairAccessory",
    "headscarfStyle",
    "hairAccessoryColor"
] as const satisfies readonly (keyof AvatarConfig)[];

export type HairColour = NonNullable<AvatarConfig["hairColor"]>;

/** The kit's hair colours that grow naturally: a family member takes the player's only from these, never a dyed pink or blue. */
export const NATURAL_HAIR: readonly HairColour[] = ["black", "brown", "auburn", "red", "blonde", "grey", "white"];

/** The player's hair colours a family member takes (`takes`, Lina, a teenager, without grey or white); any other, she keeps her own. */
export interface FamilyColours {
    readonly takes: readonly HairColour[];
}

/** Whether the family goes bareheaded beside this player: when the player has no headscarf, whatever their gender. */
export const familyUncovered = (player: AvatarConfig = playerLook()): boolean => player.hairAccessory !== "headscarf";

/**
 * The look beside this player: `covered` as it is, or, beside a bareheaded player, the same with the headscarf taken off and `hair` in the
 * player's hair colour (set on a shaved player's look too, though it does not show on them), or `covered`'s own colour if it is not one this
 * member takes (`colours.takes`). The tie of `hair`, if any, takes the scarf's colour.
 */
export const familyLook = (
    covered: AvatarConfig,
    hair: FamilyHair,
    player: AvatarConfig = playerLook(),
    colours: FamilyColours = { takes: NATURAL_HAIR }
): AvatarConfig => {
    if (!familyUncovered(player)) return covered;
    const clothes: Record<string, unknown> = { ...covered };
    for (const field of HAIR_FIELDS) delete clothes[field];
    const { hairAccessoryColor } = covered;
    const tied = (TIES as readonly string[]).includes(hair.hairAccessory ?? "none");
    const theirs = player.hairColor && colours.takes.includes(player.hairColor) ? player.hairColor : covered.hairColor;
    return {
        ...(clothes as AvatarConfig),
        ...hair,
        hairColor: theirs,
        ...(tied && hairAccessoryColor ? { hairAccessoryColor } : {})
    };
};

/**
 * A look that follows the player, made again only when the player's look changes (a new choice, or another save loaded), so the same
 * object is drawn from one frame to the next.
 */
export const followsPlayer = (covered: AvatarConfig, hair: FamilyHair, colours: FamilyColours): (() => AvatarConfig) => {
    let seen: AvatarConfig | undefined;
    let made: AvatarConfig = covered;
    return () => {
        const player = playerLook();
        if (player !== seen) {
            seen = player;
            made = familyLook(covered, hair, player, colours);
        }
        return made;
    };
};
