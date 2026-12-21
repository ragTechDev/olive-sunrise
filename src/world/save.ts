// Saving and loading the game as one piece of text (the page keeps it in localStorage; see `src/saves.ts`). It holds the story (what the day
// remembers and the time), where Nour is, and the rubble left in Fig Lane. People's strolling and the camp are made fresh on loading. A game is
// kept only at a quiet moment, never in the middle of a sentence, a fade, a hand-over or her work, so loading never lands half-way through one.
import { createMover } from "@ragtechdev/pixel-engine";
import { editMap } from "@ragtechdev/pixel-sprites";
import { FATHER_PATH, type PlaceId } from "../places/index.ts";
import type { StorySave } from "../story/index.ts";
import { follow, go } from "./rooms.ts";
import type { Runtime } from "./runtime.ts";

/** Bump this when the saved shape changes: an older save is then left alone, not loaded. */
export const SAVE_VERSION = 3;

interface Piece {
    readonly id: "rock_pile" | "rock_heap";
    readonly x: number;
    readonly y: number;
    readonly count?: number;
}

interface Save {
    readonly version: number;
    readonly story: StorySave;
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
        story.bedStage === undefined &&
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

/** Puts the game back as the text says. False, with nothing changed, if it is not a save of this version. */
export const loadGame = (rt: Runtime, text: string): boolean => {
    let save: Save;
    try {
        save = JSON.parse(text) as Save;
    } catch {
        return false;
    }
    if (!save || save.version !== SAVE_VERSION || !save.story || !save.hero || !(save.place in rt.maps)) return false;
    rt.story.restore(save.story);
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
