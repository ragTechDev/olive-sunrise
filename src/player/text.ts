// Words only: the customization screen, where the player chooses who goes home before the story begins, and the words that follow their gender
// (docs/systems/player-choice.md). The controls and values are listed by id in `tuning.ts` (`LOOK_CONTROLS`); these are what each is called.
import type { ByInput, Message } from "../content/types.ts";

export const TITLE: Message = "Who goes home";
/** Under the title. */
export const NOTE: Message = "Play as Nour, or make someone of your own.";
/** For a screen reader: the picture that follows the choices. */
export const PREVIEW_LABEL: Message = "How they will look";

/** The two ways to begin, and what is said of Nour when she is chosen. */
export const AS_NOUR: Message = "Nour";
export const AS_OWN: Message = "Someone of my own";
export const WHO_LABEL: Message = "Who";
export const NOUR_NOTE: Message = "Nour is inspired by one of the people who made this game, whose story it grew from.";

/** The tabs. */
export const TABS: Readonly<Record<string, Message>> = { body: "Body", hair: "Hair", clothes: "Clothes" };

/** The gender row, and each gender with its pronouns. */
export const GENDER_LABEL: Message = "Gender";
export const GENDERS: Readonly<Record<string, Message>> = {
    woman: "Woman (she/her)",
    man: "Man (he/him)",
    fluid: "Gender-fluid (they/them)"
};

/**
 * The words that stand for the player in a line, by gender: `{they}`, `{them}`, `{their}`, `{theirs}` and `{themself}`, the same capitalised to
 * begin a sentence, `{child}` (what their parents call them) and `{sibling}` (what their sisters call them). Write a line so its verb does not
 * change with them ("{They} brought us supper", not "{they} is"), so it reads right for all three.
 */
export const PRONOUNS: Readonly<Record<string, Readonly<Record<string, Message>>>> = {
    woman: {
        they: "she",
        them: "her",
        their: "her",
        theirs: "hers",
        themself: "herself",
        They: "She",
        Them: "Her",
        Their: "Her",
        child: "daughter",
        sibling: "sister"
    },
    man: {
        they: "he",
        them: "him",
        their: "his",
        theirs: "his",
        themself: "himself",
        They: "He",
        Them: "Him",
        Their: "His",
        child: "son",
        sibling: "brother"
    },
    fluid: {
        they: "they",
        them: "them",
        their: "their",
        theirs: "theirs",
        themself: "themself",
        They: "They",
        Them: "Them",
        Their: "Their",
        child: "child",
        sibling: "sibling"
    }
};

/** What each control is called. `accessoryColor` is the scarf's colour, or the tie's when there is no scarf. */
export const CONTROLS: Readonly<Record<string, Message>> = {
    skin: "Skin",
    eyes: "Eyes",
    scarf: "Headscarf",
    scarfStyle: "Worn",
    hairLength: "Length",
    hairFront: "Front",
    hairBack: "Back",
    hairDrape: "Falls",
    hairTexture: "Texture",
    hairColor: "Colour",
    tie: "Tie",
    accessoryColor: "Scarf colour",
    collar: "Neckline",
    sleeves: "Sleeves",
    topLength: "Top length",
    tuck: "Top worn",
    topColor: "Top colour",
    bottom: "Bottom",
    skirtShape: "Skirt",
    bottomLength: "Bottom length",
    bottomColor: "Bottom colour",
    shoes: "Shoes",
    shoeColor: "Shoe colour"
};
export const TIE_COLOUR: Message = "Tie colour";

const COLOURS: Readonly<Record<string, Message>> = {
    green: "Olive",
    teal: "Teal",
    grey: "Grey",
    blue: "Blue",
    red: "Brick",
    orange: "Rust",
    yellow: "Ochre",
    white: "Cream",
    pink: "Rose",
    purple: "Plum"
};

/** What each value is called, by control. */
export const VALUES: Readonly<Record<string, Readonly<Record<string, Message>>>> = {
    skin: { fair: "Fair", light: "Light", tan: "Tan", medium: "Medium", brown: "Brown", deep: "Deep" },
    eyes: { dark: "Dark", brown: "Brown", hazel: "Hazel", green: "Green", blue: "Blue", grey: "Grey" },
    scarf: { on: "On", off: "Off" },
    scarfStyle: { tucked: "Tucked in", throwback: "Thrown back" },
    hairLength: {
        bald: "Shaved",
        ear: "To the ear",
        chin: "To the chin",
        shoulder: "To the shoulder",
        armpit: "Past the shoulder",
        midBack: "Long"
    },
    hairFront: { centerPart: "Parted", bangs: "Fringe", sideSwept: "Swept aside" },
    hairBack: {
        looseBlunt: "Loose, straight cut",
        looseV: "Loose, pointed",
        looseU: "Loose, rounded",
        highPonytailRight: "High tail, right",
        highPonytailLeft: "High tail, left",
        highPonytailMiddle: "High tail",
        lowPonytailRight: "Low tail, right",
        lowPonytailLeft: "Low tail, left",
        lowPonytailMiddle: "Low tail",
        highPigtails: "Two high tails",
        lowPigtails: "Two low tails"
    },
    hairDrape: { overShoulder: "In front", behindShoulder: "Behind", overAndBehindShoulder: "Both" },
    hairTexture: { straight: "Straight", wavy: "Wavy", curly: "Curly", coiled: "Coiled" },
    hairColor: {
        black: "Black",
        brown: "Brown",
        auburn: "Auburn",
        red: "Red",
        blonde: "Fair",
        grey: "Grey",
        white: "White",
        pink: "Pink",
        blue: "Blue"
    },
    tie: { none: "None", hairtie: "Band", scrunchie: "Scrunchie", bow: "Bow" },
    accessoryColor: { ...COLOURS },
    collar: {
        round: "Round",
        scoop: "Scoop",
        square: "Square",
        v: "V",
        plunge: "Deep V",
        boat: "Boat",
        sweetheart: "Sweetheart",
        keyhole: "Keyhole",
        shirt: "Shirt collar",
        polo: "Polo",
        henley: "Buttoned",
        turtleneck: "Turtleneck",
        mock: "High",
        cowl: "Cowl",
        halter: "Halter",
        offShoulder: "Off the shoulder",
        oneShoulder: "One shoulder",
        straps: "Straps",
        strapless: "Strapless"
    },
    sleeves: { none: "None", cap: "Cap", short: "Short", long: "Long" },
    topLength: { crop: "Cropped", short: "Short", regular: "To the waist", long: "Below the waist", hip: "To the hip", tunic: "Tunic" },
    tuck: { untucked: "Over", tucked: "Tucked in", onePiece: "As one (a dress)" },
    topColor: { ...COLOURS },
    bottom: { pants: "Trousers", skirt: "Skirt" },
    skirtShape: { flowing: "Flowing", pleated: "Pleated", pencil: "Straight" },
    bottomLength: { short: "Short", knee: "To the knee", calf: "To the calf", ankle: "To the ankle", floor: "To the floor" },
    bottomColor: { ...COLOURS },
    shoes: { shoes: "Shoes", sandals: "Sandals", boots: "Boots", none: "Barefoot" },
    shoeColor: { ...COLOURS }
};

/** The name fields, each with its default already in it: the player's own (not while Nour is chosen) and the tent city's. */
export const NAME_LABEL: Message = "Name";
export const CAMP_LABEL: Message = "The tent city";
/** Under the fields. */
export const NAMES_NOTE: Message = "Letters of any script, up to {max}.";

/** Beside a name field when Begin finds it cannot be kept. Short: the field and what is in it stay as they are. */
export const NAME_PROBLEMS: Readonly<Record<string, Message>> = {
    empty: "A name, please.",
    long: "At most {max} letters.",
    letters: "Only letters, with spaces, apostrophes or hyphens between them."
};

/** Shown on the Hair tab while the hair is under a headscarf. */
export const UNDER_SCARF: Message = "The hair is under the headscarf.";

/** The buttons either side of a row, for a screen reader: "Previous Skin". */
export const PREVIOUS: Message = "Previous {row}";
export const NEXT: Message = "Next {row}";

export const CONFIRM: Message = "Begin";
export const BACK: Message = "Back";

/** At the foot of the screen: how to choose. */
export const KEYS: ByInput = {
    touch: "Tap a tab, then the arrows or the sliders, or a name to write one.",
    keys: "Up and down pick a row, left and right change it · Esc goes back"
};
