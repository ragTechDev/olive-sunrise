import { setPlayerChoice } from "./player/index.ts";
import { choiceIn, clearSave } from "./saves.ts";
import type { TitleChoice } from "./systems/title/rules.ts";

/** What the page does between the title scene and the game: show the title, and show the customization screen (true once Begin is pressed). */
export interface TitleSteps {
    readonly title: () => Promise<TitleChoice>;
    readonly customize: () => Promise<boolean>;
    readonly storage: Pick<Storage, "getItem" | "removeItem">;
    readonly slot?: string;
}

/**
 * The title scene and, for New game, the customization screen (docs/systems/title-scene.md, docs/systems/player-choice.md). Begin puts the choice
 * in use (the screen does) and only then erases the save; Back shows the title scene again with the save and its look and names as they were, so
 * changing one's mind never loses a game. Resolves with what the player chose: "continue", or "new" once they have begun.
 */
export async function fromTitle({ title, customize, storage, slot }: TitleSteps): Promise<TitleChoice> {
    let chosen = await title();
    while (chosen === "new") {
        if (await customize()) {
            clearSave(storage);
            return "new";
        }
        setPlayerChoice(choiceIn(storage, slot));
        chosen = await title();
    }
    return chosen;
}
