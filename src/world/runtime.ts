// What the world is made of while it runs, shared by the modules of this folder: where Nour is, the room, the people, the camera, the
// hand-overs and the fade.
import { createCamera, createMover, createToss, createTransition, type Direction } from "@ragtechdev/pixel-engine";
import { mapTileSize, TILE_SIZE, type TileMap } from "@ragtechdev/pixel-sprites";
import { PEOPLE } from "../npcs/index.ts";
import {
    blueInterior,
    camp,
    courtyard,
    FATHER_STARTS,
    ruinedHome,
    schoolInterior,
    medicalInterior,
    TENT_START,
    tentInterior,
    type PlaceId
} from "../places/index.ts";
import { createStory, type Story } from "../story/index.ts";
import { PASS_SECONDS } from "../chapters/ch1/opening/copy/tuning.ts";
import { HANDOFF, random } from "./constants.ts";
import type { Mob, View } from "./types.ts";

export type Mover = ReturnType<typeof createMover>;
export type Camera = ReturnType<typeof createCamera>;

/** Things that fly into her hands and are held there: each has a picture of its own. */
export type HeldThing = "cardboard" | "pencil" | "book" | "keyboard" | "laptop" | "copper-scrap" | "tin-scrap";

export interface Runtime {
    /** What to do when she chooses to start a new game (the page erases the save and begins again). */
    newGame: (() => void) | undefined;
    readonly story: Story;
    readonly chance: () => number;
    /** Each place's map as it is now; the camp's and the yard's change as the game edits them. */
    readonly maps: Record<PlaceId, TileMap>;
    place: PlaceId;
    map: TileMap;
    hero: Mover;
    readonly mobs: Mob[];
    readonly father: Mob;
    /** How far along the father's walk into the tent he is. */
    fatherStep: number;
    view: View;
    camera: Camera;
    /** A pile of rubble she is clearing: she works at it while it shrinks (`shown` pieces of it are left), and it goes into the heap when done. */
    /** Where the thing A would act on is (in pixels of the map), worked out each frame she walks; the touch button floats over it. */
    actAt: { x: number; y: number } | undefined;
    work: { x: number; y: number; mine: boolean; left: number; shown: number } | undefined;
    /** Salma, once she has climbed out of her rubble: where she stands, which way she faces, and how long she has been out. */
    salma: { x: number; y: number; facing: Direction; t: number; moving: boolean } | undefined;
    /** Things passing from one pair of hands to another: the map, the newspaper, the kettle. */
    readonly toss: ReturnType<typeof createToss<"map" | "newspaper" | "kettle" | "battery" | "bread" | "phone" | "bundle" | HeldThing>>;
    handedOver: boolean;
    /** The map is in the air from Nour to the icon. */
    mapFlying: boolean;
    /** Where the map is heading (the icon's centre, in the world), and the seconds it has left to fade out once it has stopped there. */
    mapAt: { x: number; y: number } | undefined;
    mapFade: number | undefined;
    /** Where the map icon sits on the screen, as a fraction of the picture's width and height to its centre, if the page knows. */
    mapIconAt: (() => { x: number; y: number } | undefined) | undefined;
    /** The bread her mother passed her is in the air: Nour waits for it. */
    breadFlying: boolean;
    /** The tent's table has been laid with the food Nour brought. */
    tableSet: boolean;
    /** Her phone is in the air between Mazen and Nour. */
    phoneFlying: boolean;
    /** A piece of cardboard or the pencil is in the air towards Nour: it joins the bag, with a + above her head, when it lands. */
    itemFlying: "bundle" | HeldThing | undefined;
    /** The + and the picture that float up over Nour's head as something joins her bag, and how long they have left. */
    gain: { items: string[]; left: number } | undefined;
    /** Going from one place to another fades the screen to a warm dark and back, so the cut is soft. */
    readonly transition: ReturnType<typeof createTransition>;
    /**
     * A finer canvas laid over the picture while the opening shot pans over the camp: the main canvas holds one pixel per game pixel, so a
     * slow pan on it moves in jumps. This one has a pixel for each pixel on screen, so the pan glides. Absent in tests.
     */
    overlay: { readonly canvas: HTMLCanvasElement; readonly ctx: CanvasRenderingContext2D; readonly scale: number } | undefined;
    /** When the world last ran a step, in milliseconds on the page's clock: the picture slides on between steps by the time since. */
    updatedAt: number;
    /** Seconds the world has been running, for the little things people do while they stand. */
    time: number;
    /** Seconds Nour has spent walking to her mother; if something in the way holds her up, she is put beside her. */
    toMother: number;
    /** Seconds spent in the bedtime walk to her mattress and lying on it. */
    bedTime: number;
    /** Seconds spent walking to Huda's table to copy the map. */
    toTable: number;
    /** The slow fades that show time passing while the two copy the map: how many have begun. */
    passes: number;
    readonly passage: ReturnType<typeof createTransition>;
    /** The long fade of a night's sleep: slow out, slow in, so that it is plain a night has passed. */
    readonly night: ReturnType<typeof createTransition>;
}

export const mapSize = (map: TileMap) => {
    const t = mapTileSize(map);
    return { width: t.width * TILE_SIZE, height: t.height * TILE_SIZE };
};

export function createRuntime(initial: View, touch?: () => boolean): Runtime {
    const story = createStory(touch);
    const chance = random(11);
    const maps: Record<PlaceId, TileMap> = {
        camp: camp(),
        house: courtyard(),
        home: ruinedHome(),
        tent: tentInterior,
        blue: blueInterior,
        school: schoolInterior,
        medical: medicalInterior
    };
    const place: PlaceId = "tent";
    const map = maps[place];
    const mobs = PEOPLE.map((def): Mob => ({
        def,
        x: def.id === "father" ? FATHER_STARTS.x : def.x * TILE_SIZE,
        y: def.id === "father" ? FATHER_STARTS.y : def.y * TILE_SIZE,
        facing: def.facing,
        moving: false,
        wait: 1 + chance() * 3,
        next: 0,
        talkKey: "",
        home: false,
        talking: false
    }));
    return {
        newGame: undefined,
        story,
        chance,
        maps,
        place,
        map,
        hero: createMover({ x: TENT_START.x, y: TENT_START.y, facing: "right", assist: 3 }),
        mobs,
        father: mobs.find((m) => m.def.id === "father")!,
        fatherStep: 0,
        view: initial,
        camera: createCamera(initial, mapSize(map)),
        actAt: undefined,
        work: undefined,
        salma: undefined,
        toss: createToss<"map" | "newspaper" | "kettle" | "battery" | "bread" | "phone" | "bundle" | HeldThing>({
            duration: HANDOFF,
            arc: 10
        }),
        handedOver: false,
        mapFlying: false,
        mapAt: undefined,
        mapFade: undefined,
        mapIconAt: undefined,
        breadFlying: false,
        tableSet: false,
        phoneFlying: false,
        itemFlying: undefined,
        gain: undefined,
        transition: createTransition(),
        overlay: undefined,
        updatedAt: 0,
        time: 0,
        toMother: 0,
        bedTime: 0,
        toTable: 0,
        passes: 0,
        passage: createTransition({ out: PASS_SECONDS, in: PASS_SECONDS }),
        night: createTransition({ out: 2.4, in: 3 })
    };
}
