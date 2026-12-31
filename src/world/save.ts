// Saving and loading the game as one piece of text (the page keeps it in localStorage; see `src/saves.ts`). It holds the story (what the day
// remembers and the time), the player's choice of look and names, where Nour is, and the rubble left in Fig Lane. People's strolling and the camp are made fresh on loading. A game is
// kept only at a quiet moment, never in the middle of a sentence, a fade, a hand-over or her work, so loading never lands half-way through one.
import { createMover } from "@ragtechdev/pixel-engine";
import { editMap } from "@ragtechdev/pixel-sprites";
import { FATHER_PATH, type PlaceId } from "../places/index.ts";
import { cleanChoice, playerChoice, setPlayerChoice, type PlayerChoice } from "../player/index.ts";
import type { StorySave } from "../story/index.ts";
import { follow, go } from "./rooms.ts";
import type { Runtime } from "./runtime.ts";

/** Bump this when the saved shape changes: an older save is then left alone, not loaded, unless it is in `READS`. */
export const SAVE_VERSION = 6;

/**
 * The versions a save may have and still load: 5 is 6 with stamina in olives (0 to 10), which `upgrade` turns into percent; 4 is 5 without the
 * player's choice, which then takes the defaults.
 */
const READS: readonly number[] = [4, 5, SAVE_VERSION];

/**
 * The save formats, not the tuning: before version 6 a save held stamina in olives, out of OLD_MAX_OLIVES; from version 6 it holds percent,
 * out of V6_MAX. A later change to the tuning must not change how an old save is read.
 */
const OLIVES_UNTIL = 6;
const OLD_MAX_OLIVES = 10;
const V6_MAX = 100;
const PERCENT_PER_OLIVE = V6_MAX / OLD_MAX_OLIVES;
/** An amount in olives in this version's units, or the value as it was if it is not a number. */
const fromOlives = (v: unknown): unknown => (typeof v === "number" ? v * PERCENT_PER_OLIVE : v);

interface Piece {
    readonly id: "rock_pile" | "rock_heap";
    readonly x: number;
    readonly y: number;
    readonly count?: number;
}

interface Save {
    readonly version: number;
    readonly story: StorySave;
    /** Her look and the names the player chose (docs/systems/player-choice.md); cleaned on loading, and the defaults if it is missing. */
    readonly player?: PlayerChoice;
    readonly place: PlaceId;
    readonly hero: { readonly x: number; readonly y: number; readonly facing: "up" | "down" | "left" | "right" };
    /** The rubble and the heap left in the yard. */
    readonly yard: readonly Piece[];
    /** The fallen ceiling left inside the house. */
    readonly inside: readonly Piece[];
}

const isPiece = (o: { id: string }): o is Piece => o.id === "rock_pile" || o.id === "rock_heap";

/** Whether now is a quiet moment to keep the game. */
export const quiet = (rt: Runtime): boolean => {
    const { story } = rt;
    return (
        story.phase !== "tent" &&
        story.openingTime === undefined &&
        !story.busy &&
        !rt.transition.active &&
        !rt.passage.active &&
        !rt.night.active &&
        !rt.toss.flight &&
        !rt.itemFlying &&
        !rt.work &&
        !rt.salma &&
        !story.salma &&
        !story.copying &&
        !story.eating &&
        !story.body.fainted &&
        !story.mapOpen &&
        !story.panel &&
        !story.contactsOpen &&
        !story.settings.open &&
        !story.pamphletOpen &&
        !story.notice &&
        !story.bookOpen &&
        !rt.breadFlying &&
        !rt.mapFlying &&
        !rt.phoneFlying
    );
};

/** The game as text, or undefined if this is not a quiet moment. */
export const saveGame = (rt: Runtime): string | undefined => {
    if (!quiet(rt)) return undefined;
    const save: Save = {
        version: SAVE_VERSION,
        story: rt.story.snapshot(),
        player: playerChoice(),
        place: rt.place,
        hero: { x: rt.hero.x, y: rt.hero.y, facing: rt.hero.facing },
        yard: rt.maps.house.objects
            .filter(isPiece)
            .map((o) => ({ id: o.id, x: o.x, y: o.y, ...(o.count === undefined ? {} : { count: o.count }) })),
        inside: rt.maps.home.objects
            .filter(isPiece)
            .map((o) => ({ id: o.id, x: o.x, y: o.y, ...(o.count === undefined ? {} : { count: o.count }) }))
    };
    return JSON.stringify(save);
};

/** The places a save may leave her in. */
const PLACES: readonly PlaceId[] = ["camp", "house", "home", "tent", "blue", "school", "medical"];

/** The save in the text, or undefined if it is damaged or of a version this game does not read. Needs no world, so the title scene can ask. */
const parse = (text: string): Save | undefined => {
    let save: Save;
    try {
        save = JSON.parse(text) as Save;
    } catch {
        return undefined;
    }
    if (!save || typeof save !== "object" || !READS.includes(save.version) || !save.story || !save.hero || !PLACES.includes(save.place))
        return undefined;
    return upgrade(save);
};

/**
 * An older save in this version's units: stamina in olives becomes the same fraction of full in percent, and so do the amounts a meal runs
 * from and to (its `left` and `total` are seconds, and stay as they are).
 */
const upgrade = (save: Save): Save => {
    const old: unknown = save.story.state;
    // Anything but a plain object of state (null, a number) is left as it was.
    if (save.version >= OLIVES_UNTIL || old === null || typeof old !== "object") return save;
    // Each amount on its own, wherever it is a number.
    const state: Record<string, unknown> = { ...old };
    if ("stamina" in state) state.stamina = fromOlives(state.stamina);
    const eating = state.eating as { from?: unknown; to?: unknown } | undefined;
    if (eating && typeof eating === "object") state.eating = { ...eating, from: fromOlives(eating.from), to: fromOlives(eating.to) };
    return { ...save, story: { ...save.story, state } };
};

/** Whether the text is a save this game can load. */
export const readableSave = (text: string): boolean => parse(text) !== undefined;

/** The player's choice a save holds, cleaned, read without making the world (the title scene draws her before the game is made): the defaults
 * for a save that is damaged or of a version this game does not read, as loading it would leave them. */
export const savedChoice = (text: string | null): PlayerChoice => cleanChoice(text === null ? undefined : parse(text)?.player);

/** Puts the game back as the text says: a save of any version in `READS`, upgraded to this one. False, with nothing changed, if it is damaged or of a version this game does not read. */
export const loadGame = (rt: Runtime, text: string): boolean => {
    const save = parse(text);
    if (!save || !(save.place in rt.maps)) return false;
    rt.story.restore(save.story);
    setPlayerChoice(save.player);
    // The yard has the rubble the save has: the fresh map's piles come out, and the saved ones go in.
    const fresh = rt.maps.house;
    rt.maps.house = editMap(fresh, {
        remove: fresh.objects.filter(isPiece).map((o) => ({ id: o.id, x: o.x, y: o.y })),
        add: [...save.yard]
    });
    const home = rt.maps.home;
    rt.maps.home = editMap(home, {
        remove: home.objects.filter(isPiece).map((o) => ({ id: o.id, x: o.x, y: o.y })),
        add: [...(save.inside ?? [])]
    });
    // What the scene does once, when the story reaches it, has already been done.
    rt.handedOver = rt.story.hasMap;
    for (const m of rt.mobs) m.placed = undefined;
    rt.tableSet = false;
    rt.salma = undefined;
    rt.work = undefined;
    rt.itemFlying = undefined;
    rt.passes = 0;
    // The father, if he has come in, is where his walk ended (the fresh game has him at the tent's entrance).
    if (rt.story.fatherIn) {
        const end = FATHER_PATH[FATHER_PATH.length - 1]!;
        rt.father.x = end.x;
        rt.father.y = end.y;
        rt.father.facing = "up";
        rt.fatherStep = FATHER_PATH.length;
    }
    go(rt, save.place, save.hero.x, save.hero.y, save.hero.facing);
    rt.hero = createMover({ x: save.hero.x, y: save.hero.y, facing: save.hero.facing, assist: 3 });
    follow(rt);
    return true;
};
