// One frame of the game: the story, the people, the hand-overs, the map, the doors, and what the buttons do.
import type { Game, Scene } from "@ragtechdev/pixel-engine";
import { avatarHandPoint, TILE_SIZE, type AvatarConfig } from "@ragtechdev/pixel-sprites";
import { NOUR_LOOK } from "../player/index.ts";
import { CAMP_SPAWN, CARDBOARD, COT_WAKE, TENT_START, YARD_SPAWN } from "../places/index.ts";
import { GAIN_SECONDS, MAP_FADE } from "./constants.ts";
import { campWarming } from "../render/camp-ground.ts";
import { render, roomsWarming } from "../render/draw.ts";
import { PASS_FROM } from "../chapters/ch1/opening/copy/tuning.ts";
import { copyScene } from "../chapters/ch1/opening/copy/choreography.ts";
import { pileCentre, working } from "../chapters/ch1/opening/ruin/work.ts";
import { salmaScene } from "../chapters/ch1/opening/ruin/salma.ts";
import { actTarget, interact, walkToBed, walkToMother } from "./interact.ts";
import { arrangePlans, createWanderers, evening, fatherWalks, layTable, wander } from "./people.ts";
import { checkDoors, follow, go, here, heroOpen, shoreShove, travel } from "./rooms.ts";
import type { HeldThing, Runtime } from "./runtime.ts";
import type { Ctx } from "./types.ts";

/** The page's clock in milliseconds (0 where there is none). */
const now = () => (typeof performance === "undefined" ? 0 : performance.now());

export function createScene(rt: Runtime) {
    const { story, toss, transition } = rt;
    const wanderers = createWanderers(rt);
    /** Where Nour's hand is now, in the world: what is passed to her comes to rest there, over her hands, and stops. */
    const handPoint = () => {
        const look = { ...NOUR_LOOK, armPose: "carry", armSide: "right" } as AvatarConfig;
        const hand = avatarHandPoint(look, rt.hero.facing === "up" ? "right" : rt.hero.facing);
        return { x: rt.hero.x + hand.x, y: rt.hero.y + hand.y };
    };
    const walkable = (box: Parameters<typeof heroOpen>[1]) => heroOpen(rt, box);

    return (game: Game<Ctx>): Scene<Ctx> => ({
        enter() {
            follow(rt);
        },
        update(dt) {
            rt.actAt = undefined;
            if (story.settings.open) {
                // The settings sheet is open: the game is paused. The clock, the neighbours and the animations all stand still; only the
                // sheet answers (the arrows move, A chooses, B goes back).
                for (const way of ["up", "down", "left", "right"] as const) if (game.input.wasPressed(way)) story.moveSettings(way);
                if (game.input.wasPressed("a")) story.chooseSettings();
                if (game.input.wasPressed("b")) story.backSettings();
                return;
            }
            // The opening waits in the dark while the rest of the sea's pictures are made, so its slow pan never stops for one.
            story.heroStill(!rt.hero.moving);
            story.update(story.openingTime !== undefined && (campWarming(rt.maps.camp) || roomsWarming()) ? 0 : dt);
            rt.updatedAt = now();
            rt.time += dt;
            // A (Space, Z or the A button) skips the opening shot, and the first words begin.
            if (game.input.wasPressed("a")) story.skipOpening();
            transition.update(dt);
            rt.passage.update(dt);
            rt.night.update(dt);
            // Copying the map takes an afternoon: the picture fades slowly out and in, once, as the hours go by.
            if (story.copying === "work") {
                if (rt.passes < 1 && story.copyProgress >= PASS_FROM && rt.passage.start(() => {})) rt.passes += 1;
            } else if (!story.copying) rt.passes = 0;
            if (story.fatherEntering) fatherWalks(rt, dt);
            evening(rt, dt);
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
            toss.update(dt);
            // Huda has handed the map over: it flies from her to Nour.
            if (story.hasMap && !rt.handedOver) {
                rt.handedOver = true;
                const huda = rt.mobs.find((m) => m.def.id === "huda")!;
                toss.start("map", { x: huda.x, y: huda.y }, () => ({ x: rt.hero.x, y: rt.hero.y }));
            }
            // She has put the box away: the map leaves her hands for the icon at the top right, which shows once it lands.
            if (!toss.flight && story.takeMapStow()) {
                rt.mapFlying = true;
                toss.start("map", { x: rt.hero.x, y: rt.hero.y }, () => {
                    // Where the icon is (the page says), else the corner it sits in.
                    const at = rt.mapIconAt?.() ?? { x: 1 - 14 / rt.view.width, y: 10 / rt.view.height };
                    rt.mapAt = { x: rt.camera.x + at.x * rt.view.width, y: rt.camera.y + at.y * rt.view.height };
                    return rt.mapAt;
                });
            }
            // It stops at the icon's centre and fades out quickly; then the icon fades in.
            if (rt.mapFlying && !toss.flight) {
                rt.mapFade = (rt.mapFade ?? MAP_FADE + dt) - dt;
                if (rt.mapFade <= 0) {
                    rt.mapFade = undefined;
                    rt.mapFlying = false;
                    story.mapStowed();
                }
            }
            // Huda has passed her kettle to Nour: it flies from her to Nour.
            if (story.takeKettleHandoff() === "huda") {
                const huda = rt.mobs.find((m) => m.def.id === "huda")!;
                toss.start("kettle", { x: huda.x, y: huda.y }, () => ({ x: rt.hero.x, y: rt.hero.y }));
            }
            // Her mother has passed her bread: it flies from her to Nour, and when it lands Nour eats it by herself.
            if (story.takeBreadHandoff() === "mother") {
                const mother = rt.mobs.find((m) => m.def.id === "mother")!;
                rt.breadFlying = true;
                toss.start("bread", { x: mother.x, y: mother.y }, () => ({ x: rt.hero.x, y: rt.hero.y }));
            }
            if (rt.breadFlying && !toss.flight) {
                rt.breadFlying = false;
                story.breadArrived();
            }
            // Mazen holds out her phone: it flies from him to her, and when it lands it is hers.
            if (story.takePhoneHandoff() === "mazen") {
                const mazen = rt.mobs.find((m) => m.def.id === "mazen")!;
                rt.phoneFlying = true;
                toss.start("phone", { x: mazen.x, y: mazen.y }, () => ({ x: rt.hero.x, y: rt.hero.y }));
            }
            if (rt.phoneFlying && !toss.flight) {
                rt.phoneFlying = false;
                story.phoneArrived();
            }
            // A piece of cardboard picked up, or the pencil Amal passes: it flies to Nour's hands and joins the bag with a + over her head.
            const piece = story.takeCardboardHandoff();
            if (piece !== undefined) {
                const spot = CARDBOARD[piece]!;
                rt.itemFlying = "cardboard";
                toss.start("cardboard", { x: spot.x * TILE_SIZE + TILE_SIZE / 2, y: spot.y * TILE_SIZE + TILE_SIZE / 2 }, handPoint);
            }
            const pencilFrom = story.takePencilHandoff();
            if (pencilFrom) {
                // From Amal when she lends it, from Huda's table when it comes back; from beside Nour if Huda is not to be found.
                const giver = rt.mobs.find((m) => m.def.id === pencilFrom);
                rt.itemFlying = "pencil";
                toss.start(
                    "pencil",
                    giver
                        ? { x: giver.x + TILE_SIZE / 2, y: giver.y + TILE_SIZE / 2 }
                        : { x: rt.hero.x + TILE_SIZE, y: rt.hero.y + TILE_SIZE / 2 },
                    handPoint
                );
            }
            // Something comes up out of the rubble into her hands (scrap, the book, the laptop), one thing at a time.
            if (!rt.itemFlying && !rt.work) {
                const find = story.takeFind();
                if (find) {
                    rt.itemFlying = find.id as HeldThing;
                    toss.start(rt.itemFlying, pileCentre(find.x, find.y), handPoint);
                }
            }
            // Salma holds out the keyboard.
            if (story.takeKeyboardHandoff() && rt.salma) {
                rt.itemFlying = "keyboard";
                toss.start("keyboard", { x: rt.salma.x + TILE_SIZE / 2, y: rt.salma.y + TILE_SIZE / 2 }, handPoint);
            }
            // Time is passing (the book): the screen fades slowly out and in, and the story goes on when it is dark.
            const passing = story.takePassage();
            if (passing) rt.passage.start(() => story.passed(passing));
            // What she chose to give flies from her held-out hands to Huda, as one overlapped bundle.
            if (story.takeGiveHandoff() === "huda") {
                const huda = rt.mobs.find((m) => m.def.id === "huda")!;
                rt.itemFlying = "bundle";
                toss.start("bundle", { x: rt.hero.x, y: rt.hero.y }, { x: huda.x, y: huda.y });
            }
            if (rt.itemFlying && !toss.flight) {
                if (rt.itemFlying === "bundle") story.giveArrived();
                else story.itemArrived(rt.itemFlying);
                rt.itemFlying = undefined;
            }
            // What goes into her bag floats up over her head as a + and small pictures.
            const gains = story.takeGains();
            if (gains.length) rt.gain = { items: [...(rt.gain?.items ?? []), ...gains], left: GAIN_SECONDS };
            if (rt.gain) {
                rt.gain.left -= dt;
                if (rt.gain.left <= 0) rt.gain = undefined;
            }
            // People take the places their schedules give them (the give-out's table and queue), or go back as the rule ends; and food she has brought fills the tent's table.
            arrangePlans(rt);
            layTable(rt);
            // Sami has passed his battery to Nour: it flies from him to her.
            if (story.takeBatteryHandoff() === "sami") {
                const sami = rt.mobs.find((m) => m.def.id === "sami")!;
                toss.start("battery", { x: sami.x, y: sami.y }, () => ({ x: rt.hero.x, y: rt.hero.y }));
            }
            // Choosing a place on the map takes her there at once: the camp and the old house are different worlds, too far to walk
            // between.
            const trip = story.takeTrip();
            // A trip takes an hour of the day: the screen fades slowly out and in to show the time passing.
            if (trip === "house") {
                rt.passage.start(() => {
                    story.spendTravel();
                    go(rt, "house", YARD_SPAWN.x * TILE_SIZE, YARD_SPAWN.y * TILE_SIZE, YARD_SPAWN.facing);
                    story.arrive();
                });
            } else if (trip === "camp") {
                rt.passage.start(() => {
                    story.spendTravel();
                    go(rt, "camp", CAMP_SPAWN.x * TILE_SIZE, CAMP_SPAWN.y * TILE_SIZE, CAMP_SPAWN.facing);
                });
            }
            if (story.takeNewGame()) rt.newGame?.();
            if (game.input.wasPressed("start")) story.toggleMap();
            // Only the last two branches below leave her free, so a find, a conversation or a new place plays out before a tired state is acted.
            story.heroFree(false);
            if (transition.leaving || rt.passage.active || rt.night.active) {
                // The screen is darkening: she waits for the other side.
                rt.hero.step(dt, null, walkable);
            } else if (story.openingTime !== undefined) {
                // The opening shot: the player only watches, and A skips it.
                rt.hero.step(dt, null, walkable);
            } else if (story.notice) {
                // A card is up in the middle of the screen: the hero waits, and A or B puts it away.
                rt.hero.step(dt, null, walkable);
                if (game.input.wasPressed("a") || game.input.wasPressed("b")) story.closeNotice();
            } else if (story.contactsOpen) {
                // The contact book is open: the hero waits, and A, B or C shuts it.
                rt.hero.step(dt, null, walkable);
                if (game.input.wasPressed("a") || game.input.wasPressed("b")) story.closeContacts();
            } else if (story.bookOpen) {
                // Her book is open: the hero waits, and A or B shuts it.
                rt.hero.step(dt, null, walkable);
                if (game.input.wasPressed("a") || game.input.wasPressed("b")) story.closeBook();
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
            } else if (story.bedStage === "walk" && !story.busy) {
                // Bedtime: Nour goes to her mattress by herself and lies down.
                walkToBed(rt, dt);
            } else if (story.bedStage === "lie") {
                // She is lying on her mattress, with her eyes closed.
                rt.hero.step(dt, null, walkable);
                rt.bedTime += dt;
            } else if (rt.work) {
                // She is working at a pile of rubble: it shrinks while she does.
                working(rt, dt);
            } else if (story.panel && !story.busy) {
                // The bag is open: the hero waits, the arrows move the cursor, A takes a thing out or chooses it, B shuts it.
                rt.hero.step(dt, null, walkable);
                for (const way of ["up", "down", "left", "right"] as const) if (game.input.wasPressed(way)) story.movePanel(way);
                if (game.input.wasPressed("a")) story.choosePanel();
                if (game.input.wasPressed("b")) story.closePanel();
            } else if (story.copying && !story.busy) {
                // Walking to Huda's table and copying the map beside her: the player only watches.
                copyScene(rt, dt);
            } else if (
                story.busy ||
                story.fatherEntering ||
                story.eating ||
                story.body.fainted ||
                rt.breadFlying ||
                rt.phoneFlying ||
                rt.itemFlying
            ) {
                // Talking: A moves the text on, up and down choose, and the hero stands still.
                rt.hero.step(dt, null, walkable);
                if (game.input.wasPressed("up")) story.dialogue.move(-1);
                if (game.input.wasPressed("down")) story.dialogue.move(1);
                if (game.input.wasPressed("a")) story.dialogue.advance();
            } else if (story.salma && story.salma !== "talk") {
                // Salma climbs out of the rubble, walks to Nour, and later goes back: Nour waits and watches.
                salmaScene(rt, dt);
            } else if (story.body.beat) {
                // A tired animation is playing: she stops where she is, facing front, and the player cannot move her until it ends.
                // She can still keep what she holds.
                story.heroFree(true);
                if (game.input.wasPressed("b")) story.keepHeld();
                rt.hero.step(dt, null, walkable);
            } else {
                story.heroFree(true);
                // B keeps what she holds; with empty hands it runs.
                if (game.input.wasPressed("b")) story.keepHeld();
                rt.hero.step(dt, game.input.heldDirection(), walkable, game.input.isDown("b") && !story.holding ? 2 : 1);
                // After sunset she can walk (and open the map) but not do anything: she says it is too dark.
                if (game.input.wasPressed("a")) story.night && rt.place !== "tent" ? story.tooDark() : interact(rt);
                rt.actAt = actTarget(rt);
            }
            checkDoors(rt);
            // Night, and she is home in the family tent: she sleeps, and the next morning begins.
            if (
                story.bedtime &&
                rt.place === "tent" &&
                !story.busy &&
                !transition.active &&
                !rt.night.active &&
                story.openingTime === undefined
            ) {
                // First the family's supper, once; then she sleeps.
                if (story.supper()) return;
                // Then her mother's bread, her walk to her mattress and lying down.
                if (story.bedStage === undefined) return void story.beginBed();
                // When she has lain a moment, the night begins.
                if (story.bedStage !== "lie" || rt.bedTime < 1.5) return;
                rt.bedTime = 0;
                rt.night.start(() => {
                    story.sleep();
                    go(rt, "tent", TENT_START.x, TENT_START.y, "right");
                });
            }
            // She has lain where she fell her time: the screen goes dark, and she is carried to the cot in the medical tent. The day is gone.
            if (story.faintOver && !rt.night.active && !rt.passage.active && !transition.active && !story.busy) {
                rt.night.start(() => {
                    story.carryOff();
                    go(rt, "medical", COT_WAKE.x, COT_WAKE.y, "down");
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
