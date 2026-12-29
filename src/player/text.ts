// Words only: the customization screen, where the player chooses Nour's look before the story begins (docs/systems/player-choice.md).
// The rows and options are listed by id in `tuning.ts` (`LOOK_ROWS`); these are what each is called on screen.
import type { ByInput, Message } from "../content/types.ts";

export const TITLE: Message = "Before she goes home";
/** Under the title. */
export const NOTE: Message = "Choose her look and the names. You can begin as she is.";
/** For a screen reader: the picture of her that follows the choices. */
export const PREVIEW_LABEL: Message = "How she will look";

/** What each row of her look is called. */
export const ROWS: Readonly<Record<string, Message>> = {
    skin: "Skin",
    eyes: "Eyes",
    scarf: "Headscarf",
    scarfColor: "Scarf colour",
    clothes: "Clothes",
    top: "Colour",
    bottom: "Trousers",
    shoes: "Shoes"
};

/** What each option is called, by row. Colours keep the kit's palette names in plain words. */
export const OPTIONS: Readonly<Record<string, Readonly<Record<string, Message>>>> = {
    skin: { fair: "Fair", light: "Light", tan: "Tan", medium: "Medium", brown: "Brown", deep: "Deep" },
    eyes: { dark: "Dark", brown: "Brown", hazel: "Hazel", green: "Green" },
    scarf: { tucked: "Tucked in", throwback: "Thrown back" },
    scarfColor: { teal: "Teal", green: "Olive", grey: "Grey", white: "Cream", red: "Brick", yellow: "Ochre", blue: "Blue" },
    clothes: { tunic: "Tunic and trousers", dress: "Long dress" },
    top: { green: "Olive", teal: "Teal", grey: "Grey", blue: "Blue", red: "Brick", orange: "Rust", yellow: "Ochre", white: "Cream" },
    bottom: { grey: "Grey", green: "Olive", blue: "Blue", white: "Cream", red: "Brick" },
    shoes: { shoes: "Shoes", sandals: "Sandals", boots: "Boots" }
};

/** The two name fields, each with its default already in it. */
export const NAME_LABEL: Message = "Her name";
export const CAMP_LABEL: Message = "The tent city";
/** Under the fields. */
export const NAMES_NOTE: Message = "Letters of any script, up to {max}.";

/** Beside a name field when Begin finds it cannot be kept. Short: the field and what is in it stay as they are. */
export const NAME_PROBLEMS: Readonly<Record<string, Message>> = {
    empty: "A name, please.",
    long: "At most {max} letters.",
    letters: "Only letters, with spaces, apostrophes or hyphens between them."
};

/** Shown in a row that changes nothing with the clothes chosen (trousers under a long dress). */
export const NOT_WORN: Message = "Not worn";

/** The buttons either side of a row, for a screen reader: "Previous Skin". */
export const PREVIOUS: Message = "Previous {row}";
export const NEXT: Message = "Next {row}";

export const CONFIRM: Message = "Begin";
export const BACK: Message = "Back";

/** At the foot of the screen: how to choose. */
export const KEYS: ByInput = {
    touch: "Tap the arrows to change a row, or a name to write one.",
    keys: "Up and down pick a row, left and right change it · Esc goes back"
};
