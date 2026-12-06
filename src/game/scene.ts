// One frame of the game: the story, the people, the hand-overs, the map, the doors, and what the buttons do.
import type { Game, Scene } from "@ragtechdev/pixel-engine";
import { TILE_SIZE } from "@ragtechdev/pixel-sprites";
import { CAMP_SPAWN, TENT_START, YARD_SPAWN } from "../places/index.ts";
import { campWarming } from "./camp-ground.ts";
import { render } from "./draw.ts";
import { interact, walkToMother } from "./interact.ts";
import { createWanderers, fatherWalks, wander } from "./people.ts";
import { checkDoors, follow, go, here, heroOpen, shoreShove, travel } from "./rooms.ts";
import type { Runtime } from "./runtime.ts";
import type { Ctx } from "./types.ts";

/** The page's clock in milliseconds (0 where there is none). */
const now = () => (typeof performance === "undefined" ? 0 : performance.now());

export function createScene(rt: Runtime) {
    const { story, toss, transition } = rt;
    const wanderers = createWanderers(rt);
    const walkable = (box: Parameters<typeof heroOpen>[1]) => heroOpen(rt, box);

    return (game: Game<Ctx>): Scene<Ctx> => ({
        enter() {
            follow(rt);
        },
        update(dt) {
            // The opening waits in the dark while the rest of the sea's pictures are made, so its slow pan never stops for one.
            story.update(story.openingTime !== undefined && campWarming(rt.maps.camp) ? 0 : dt);
            rt.updatedAt = now();
            rt.time += dt;
            // A (Space, Z or the A button) skips the opening shot, and the first words begin.
            if (game.input.wasPressed("a")) story.skipOpening();
            transition.update(dt);
            if (story.fatherEntering) fatherWalks(rt, dt);
            for (const m of here(rt)) wander(rt, wanderers, m, dt);
            if (story.openingTime !== undefined) {
                // The opening shot is over the camp, so its neighbours go about their day as usual while it plays (Nour is in her tent, so
                // nobody has to keep out of her way).
                const camp: Runtime = {
                    ...rt,
                    place: "camp",
                    map: rt.maps.camp,
                    hero: { feet: { x: -999, y: -999, width: 0, height: 0 } } as Runtime["hero"]
                };
                for (const m of here(camp)) wander(camp, wanderers, m, dt);
            }
            if (rt.pulse && (rt.pulse.left -= dt) <= 0) rt.pulse = undefined;
            toss.update(dt);
            // Huda has handed the map over: it flies from her to Nour.
            if (story.hasMap && !rt.handedOver) {
                rt.handedOver = true;
                const huda = rt.mobs.find((m) => m.def.id === "huda")!;
                toss.start("map", { x: huda.x, y: huda.y }, () => ({ x: rt.hero.x, y: rt.hero.y }));
            }
            // Huda has passed her kettle to Nour: it flies from her to Nour.
            if (story.takeKettleHandoff() === "huda") {
                const huda = rt.mobs.find((m) => m.def.id === "huda")!;
                toss.start("kettle", { x: huda.x, y: huda.y }, () => ({ x: rt.hero.x, y: rt.hero.y }));
            }
            // Choosing a place on the map takes her there at once: the camp and the old house are different worlds, too far to walk
            // between.
            const trip = story.takeTrip();
            if (trip === "house") {
                travel(rt, () => {
                    go(rt, "house", YARD_SPAWN.x * TILE_SIZE, YARD_SPAWN.y * TILE_SIZE, YARD_SPAWN.facing);
                    story.arrive();
                });
            } else if (trip === "camp") {
                travel(rt, () => go(rt, "camp", CAMP_SPAWN.x * TILE_SIZE, CAMP_SPAWN.y * TILE_SIZE, CAMP_SPAWN.facing));
            }
            if (game.input.wasPressed("start")) story.toggleMap();
            if (transition.leaving) {
                // The screen is darkening: she waits for the other side.
                rt.hero.step(dt, null, walkable);
            } else if (story.openingTime !== undefined) {
                // The opening shot: the player only watches, and A skips it.
                rt.hero.step(dt, null, walkable);
            } else if (story.pamphletOpen) {
                // The pamphlet is open: the hero waits, and A or B puts it down.
                rt.hero.step(dt, null, walkable);
                if (game.input.wasPressed("a") || game.input.wasPressed("b")) story.closePamphlet();
            } else if (story.mapOpen) {
                // The map is open: the hero waits, the arrows move the head from place to place, A chooses the one it is over, B shuts it.
                rt.hero.step(dt, null, walkable);
                for (const way of ["up", "down", "left", "right"] as const) if (game.input.wasPressed(way)) story.moveMapCursor(way);
                if (game.input.wasPressed("a")) story.chooseMap();
                if (game.input.wasPressed("b")) story.toggleMap();
            } else if (story.newspaperWith === "mother" && !story.busy) {
                // Mother holds out the newspaper: Nour goes to her by herself, up beside her, and takes it.
                walkToMother(rt, dt);
            } else if (story.busy || story.fatherEntering) {
                // Talking: A moves the text on, up and down choose, and the hero stands still.
                rt.hero.step(dt, null, walkable);
                if (game.input.wasPressed("up")) story.dialogue.move(-1);
                if (game.input.wasPressed("down")) story.dialogue.move(1);
                if (game.input.wasPressed("a")) story.dialogue.advance();
            } else {
                rt.hero.step(dt, game.input.heldDirection(), walkable, game.input.isDown("b") ? 2 : 1);
                // After sunset she can walk (and open the map) but not do anything: she says it is too dark.
                if (game.input.wasPressed("a")) story.night ? story.tooDark() : interact(rt);
            }
            checkDoors(rt);
            // Night, and she is home in the family tent: she sleeps, and the next morning begins.
            if (story.night && rt.place === "tent" && !story.busy && !transition.active && story.openingTime === undefined) {
                travel(rt, () => {
                    story.sleep();
                    go(rt, "tent", TENT_START.x, TENT_START.y, "right");
                });
            }
            shoreShove(rt);
            follow(rt);
        },
        render(ctx) {
            render(rt, ctx);
        }
    });
}
