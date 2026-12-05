// What the world is made of while it runs, shared by the modules of this folder: where Nour is, the room, the people, the camera, the
// hand-overs and the fade.
import { createCamera, createMover, createToss, createTransition } from "@ragtechdev/pixel-engine";
import { mapTileSize, TILE_SIZE, type TileMap } from "@ragtechdev/pixel-sprites";
import { PEOPLE } from "../characters/index.ts";
import { blueInterior, camp, courtyard, FATHER_STARTS, TENT_START, tentInterior, type PlaceId } from "../places/index.ts";
import { createStory, type Story } from "../story/index.ts";
import { HANDOFF, random } from "./constants.ts";
import type { Mob, View } from "./types.ts";

export type Mover = ReturnType<typeof createMover>;
export type Camera = ReturnType<typeof createCamera>;

export interface Runtime {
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
    /** The pile that just cleared, pulsing for a moment so the player sees what changed. */
    pulse: { x: number; y: number; left: number } | undefined;
    /** Things passing from one pair of hands to another: the map, the newspaper, the kettle. */
    readonly toss: ReturnType<typeof createToss<"map" | "newspaper" | "kettle">>;
    handedOver: boolean;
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
}

export const mapSize = (map: TileMap) => {
    const t = mapTileSize(map);
    return { width: t.width * TILE_SIZE, height: t.height * TILE_SIZE };
};

export function createRuntime(initial: View, touch?: () => boolean): Runtime {
    const story = createStory(touch);
    const chance = random(11);
    const maps: Record<PlaceId, TileMap> = { camp: camp(), house: courtyard(), tent: tentInterior, blue: blueInterior };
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
        talking: false
    }));
    return {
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
        pulse: undefined,
        toss: createToss<"map" | "newspaper" | "kettle">({ duration: HANDOFF, arc: 10 }),
        handedOver: false,
        transition: createTransition(),
        overlay: undefined,
        updatedAt: 0,
        time: 0,
        toMother: 0
    };
}
