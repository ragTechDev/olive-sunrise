// Puts the pieces together: the world the opening is played in. The hero walks freely; A speaks to, or clears, what is in front of them.
import { createCamera, createGame } from "@ragtechdev/pixel-engine";
import { TILE_SIZE } from "@ragtechdev/pixel-sprites";
import { VIEW } from "./constants.ts";
import { campWarming, holdCampGround, warmCampGround } from "../render/camp-ground.ts";
import { roomsWarming, warmRooms } from "../render/draw.ts";
import { canEnter, follow, here } from "./rooms.ts";
import { createRuntime, mapSize } from "./runtime.ts";
import { loadGame, saveGame } from "./save.ts";
import { createScene } from "./scene.ts";
import type { Ctx, View, World } from "./types.ts";

/** The day's world: the family tent, the camp, the blue tent and the old house's yard. */
export function createWorld(initial: View = VIEW, touch?: () => boolean): World {
    const rt = createRuntime(initial, touch);
    const game = createGame<Ctx>({ scene: createScene(rt) });
    return {
        game,
        story: rt.story,
        map: () => rt.map,
        holdCamp: () => holdCampGround(rt.maps.camp),
        warmCamp: () => {
            warmCampGround(rt.maps.camp);
            warmRooms(rt);
        },
        campReady: () => !campWarming(rt.maps.camp) && !roomsWarming(),
        place: () => rt.place,
        canAct: () => rt.actAt !== undefined,
        actAt: () => rt.actAt && { x: (rt.actAt.x - rt.camera.x) / rt.view.width, y: (rt.actAt.y - rt.camera.y) / rt.view.height },
        save: () => saveGame(rt),
        onNewGame(run) {
            rt.newGame = run;
        },
        load: (text) => loadGame(rt, text),
        canEnter: (tx, ty) => canEnter(rt, tx, ty),
        transitioning: () => rt.transition.active || rt.passage.active || rt.night.active,
        people: () => here(rt).map((m) => ({ id: m.def.id, x: m.x, y: m.y, facing: m.facing })),
        setMapIconAt(at) {
            rt.mapIconAt = at;
        },
        setOverlay(canvas, scale) {
            const ctx = canvas?.getContext("2d");
            rt.overlay = canvas && ctx ? { canvas, ctx, scale } : undefined;
        },
        resize(next) {
            rt.view = next;
            rt.camera = createCamera(next, mapSize(rt.map));
            follow(rt);
        },
        hero: {
            get x() {
                return rt.hero.x;
            },
            get y() {
                return rt.hero.y;
            },
            get tx() {
                return Math.floor((rt.hero.x + TILE_SIZE / 2) / TILE_SIZE);
            },
            get ty() {
                return Math.floor((rt.hero.y + TILE_SIZE - 2) / TILE_SIZE);
            },
            get facing() {
                return rt.hero.facing;
            }
        }
    };
}
