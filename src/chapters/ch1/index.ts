// Chapter 1: the opening arc as a story. Each step in `opening/<step>/` has its rules (`rules.ts`) and its words (`text.ts`).
import * as hintsTextEn from "./opening/hints.text.ts";
import { byInput } from "../../story/tokens.ts";
import * as favoursTextEn from "./opening/errand/favours.text.ts";
import { createContext } from "../../story/context.ts";
import { createState } from "../../story/state.ts";
import { settingsStep } from "../../systems/settings/rules.ts";
import { handsStep } from "../../systems/hands/rules.ts";
import { BAG_SLOTS, HAND_SLOTS, bagUsed, kept } from "../../systems/items/rules.ts";
import { relationshipsStep } from "../../systems/relationships/rules.ts";
import { phoneStep } from "../../systems/phone/rules.ts";
import { bodyOf, faintOver, staminaStep } from "../../systems/stamina/rules.ts";
import { MAX_STAMINA } from "../../systems/stamina/tuning.ts";
import type { Story } from "../../story/types.ts";
import { dayStep } from "./opening/day/rules.ts";
import { errandStep } from "./opening/errand/rules.ts";
import { mapStep } from "./opening/map/rules.ts";
import { ruinStep } from "./opening/ruin/rules.ts";
import { tradeStep } from "../../systems/trade/rules.ts";
import { aidStep } from "../../systems/aid/rules.ts";
import * as aidTextEn from "../../systems/aid/text.ts";
import { COPY_SECONDS } from "./opening/copy/tuning.ts";
import { DARK, TRAVEL_HOURS } from "../../systems/day-clock/tuning.ts";
import * as staminaTextEn from "../../systems/stamina/text.ts";
import { tentStep } from "./opening/tent/rules.ts";
import { words } from "../../i18n/index.ts";

const hintsText = words(hintsTextEn);
const favoursText = words(favoursTextEn);
const aidText = words(aidTextEn);
const staminaText = words(staminaTextEn);

/** `touch` says whether the touch controls are showing right now; it only changes how the map is named in the words. */
export function createStory(touch: () => boolean = () => false): Story {
    const ctx = createContext(touch);
    const { s, dialogue, clock } = ctx;
    const settings = settingsStep();
    const stamina = staminaStep(ctx);
    const phone = phoneStep(ctx);
    const tent = tentStep(ctx, stamina.eat, phone.receiveCash);
    const relations = relationshipsStep(ctx, [favoursText.MAZEN_BATTERY_EVENT]);
    const hands = handsStep(ctx, () => ruin.tryFit());
    const day = dayStep(ctx, () => hands.cannotSleep());
    const errand = errandStep(ctx, relations.gain, phone.receive);
    const map = mapStep(ctx);
    const ruin = ruinStep(ctx, relations.gain);
    const aid = aidStep(ctx, stamina.eat);
    const trading = tradeStep(ctx, stamina.eat, relations.gain, phone.earn, phone.cannotPay);

    const quest = () =>
        s.phase === "tent"
            ? tent.quest()
            : s.phase === "errand"
              ? errand.quest()
              : s.phase === "map"
                ? map.quest()
                : s.phase === "walk"
                  ? ""
                  : ruin.quest();

    const hint = () =>
        s.phase === "tent"
            ? ""
            : relations.eventNear("mazen")
              ? aidText.HINT_MAZEN
              : s.held.includes("keyboard")
                ? byInput(hintsText.HINT_KEEP_KEYBOARD, touch())
                : s.held.includes("food-bag")
                  ? aidText.HINT_BAG
                  : s.aidOpen && !s.aidServed
                    ? aidText.HINT_AID
                    : baseHint();

    const baseHint = () =>
        s.phase === "errand"
            ? errand.hint()
            : s.phase === "map"
              ? byInput(hintsText.HINT_MAP, touch())
              : s.phase === "clearing"
                ? s.homeFound
                    ? byInput(hintsText.HINT_CLEARING, touch())
                    : byInput(hintsText.HINT_FIND, touch())
                : s.phase === "parts"
                  ? ruin.hint(touch()) || hintsText.HINT_PARTS
                  : "";

    return {
        snapshot: () => ({ state: JSON.parse(JSON.stringify(s)) as Record<string, unknown>, day: clock.day, hour: clock.hour }),
        restore(save) {
            // The state is changed in place: every step of the story holds this very object.
            for (const key of Object.keys(s)) delete (s as unknown as Record<string, unknown>)[key];
            Object.assign(s, createState(), save.state);
            // A save from before the map flew to the icon, with the map already hers: the icon was there.
            if (save.state.mapStowed === undefined && s.phase !== "tent" && s.phase !== "errand") s.mapStowed = true;
            clock.set(save.day, save.hour);
            dialogue.close();
            tent.endOpening();
        },
        get settings() {
            return settings.view;
        },
        toggleSettings: settings.toggle,
        closeSettings: settings.close,
        moveSettings: settings.move,
        chooseSettings: settings.choose,
        backSettings: settings.back,
        takeNewGame: settings.takeNewGame,
        chapter: 1,
        day: 1,
        dialogue,
        clock,
        get phase() {
            return s.phase;
        },
        get errand() {
            return s.errand;
        },
        get carryingKettle() {
            return s.phase === "errand" && s.errand === "kettle";
        },
        get carrying() {
            if (s.phoneReceiving) return "phone";
            if (s.held.includes("food-bag")) return "bag";
            return s.phase !== "errand" ? undefined : s.errand === "kettle" ? "kettle" : s.errand === "battery" ? "battery" : undefined;
        },
        takeBatteryHandoff() {
            const who = s.batteryHandoff;
            s.batteryHandoff = undefined;
            return who;
        },
        takeCardboardHandoff() {
            const i = s.cardboardHandoff;
            s.cardboardHandoff = undefined;
            return i;
        },
        takePencilHandoff() {
            const who = s.pencilHandoff;
            s.pencilHandoff = undefined;
            return who;
        },
        itemArrived(item) {
            if (item === "cardboard" || item === "pencil") errand.itemArrived(item);
            else ruin.itemArrived(item);
        },
        house: ruin.house,
        get homeFound() {
            return s.homeFound;
        },
        canClear: ruin.canClear,
        practise: ruin.practise,
        practicable: ruin.practicable,
        takeFind: ruin.takeFind,
        workTime: ruin.workTime,
        wedged: ruin.wedged,
        homeEntered: ruin.homeEntered,
        get doorOpen() {
            return ruin.doorOpen;
        },
        mazenLaptop: ruin.mazenLaptop,
        samiLaptop: ruin.samiLaptop,
        takePassage: ruin.takePassage,
        passed: ruin.passed,
        get salma() {
            return s.salma;
        },
        salmaWalks: ruin.salmaWalks,
        salmaHere: ruin.salmaHere,
        salmaLeft: ruin.salmaLeft,
        takeKeyboardHandoff: ruin.takeKeyboardHandoff,
        get laptopFound() {
            return s.laptopFound;
        },
        get contacts() {
            return s.contacts;
        },
        get contactsOpen() {
            return s.contactsOpen;
        },
        toggleContacts: ruin.toggleContacts,
        closeContacts: ruin.closeContacts,
        useBox: hands.useBox,
        stashHint: hands.stashHint,
        get boxed() {
            return s.stash;
        },
        takeGains() {
            const items = s.gained;
            s.gained = [];
            return items;
        },
        takePhoneHandoff() {
            const who = s.phoneHandoff;
            s.phoneHandoff = undefined;
            return who;
        },
        phoneArrived: errand.phoneArrived,
        sami: errand.sami,
        amal: errand.amal,
        pickCardboard: errand.pickCardboard,
        beginCopy: errand.beginCopy,
        get cardboardTaken() {
            return s.cardboardTaken;
        },
        get copyProgress() {
            return s.copy?.stage === "work" ? 1 - s.copy.left / COPY_SECONDS : 0;
        },
        get copying() {
            return s.copy?.stage;
        },
        mazen: errand.mazen,
        meet: relations.meet,
        get relationships() {
            return relations.relationships();
        },
        get heartsShown() {
            return s.heartsShown;
        },
        get heartPop() {
            return s.heartPop;
        },
        get skills() {
            return s.skills;
        },
        get items() {
            return s.items;
        },
        /** What her hands hold, one entry for each thing; and what is kept in the bag, by id, and how many things it holds in all. */
        get held() {
            return s.held;
        },
        get bag() {
            return Object.fromEntries(
                Object.keys(s.items)
                    .map((id) => [id, kept(s, id)])
                    .filter(([, n]) => (n as number) > 0)
            );
        },
        bagSize: BAG_SLOTS,
        handSize: HAND_SLOTS,
        get bagUsed() {
            return bagUsed(s);
        },
        get keptEver() {
            return s.keptEver;
        },
        /** Her hands are not empty: B keeps what she holds, so she cannot run meanwhile. */
        get holding() {
            return s.held.length > 0;
        },
        get offering() {
            return s.offering;
        },
        get panel() {
            return s.panel && { ...s.panel, units: hands.units() };
        },
        keepHeld: hands.keepHeld,
        toggleBag: hands.toggleBag,
        movePanel: hands.movePanel,
        choosePanel: hands.choosePanel,
        closePanel: hands.closePanel,
        takeGiveHandoff() {
            const who = s.giveHandoff;
            s.giveHandoff = undefined;
            return who;
        },
        giveArrived: errand.giveArrived,
        get stamina() {
            return s.stamina;
        },
        maxStamina: MAX_STAMINA,
        heroStill: stamina.stand,
        heroFree: stamina.free,
        get fatigue() {
            return s.fatigue;
        },
        get body() {
            return bodyOf(s);
        },
        get eating() {
            return s.eating !== undefined;
        },
        takeBreadHandoff() {
            const who = s.breadHandoff;
            s.breadHandoff = undefined;
            return who;
        },
        breadArrived: () => (s.bedStage === "meal" ? aid.bedMealArrived() : tent.breadArrived()),
        beginBed: aid.beginBed,
        lieDown: aid.lieDown,
        get bedStage() {
            return s.bedStage;
        },
        get hasPhone() {
            return s.phone.state !== "none";
        },
        get phoneState() {
            return s.phone.state;
        },
        get phoneCharge() {
            return s.phone.charge;
        },
        get phoneUsable() {
            return phone.usable();
        },
        get coins() {
            return s.coins;
        },
        get cash() {
            return s.cash;
        },
        get cashShown() {
            return s.cashShown;
        },
        station: phone.station,
        cannotPay: phone.cannotPay,
        pay: phone.pay,
        earn: phone.earn,
        takeKettleHandoff() {
            const who = s.kettleHandoff;
            s.kettleHandoff = undefined;
            return who;
        },
        yousef: errand.yousef,
        get quest() {
            return quest();
        },
        get cleared() {
            return s.cleared;
        },
        get parts() {
            return s.parts;
        },
        get pages() {
            return s.pages;
        },
        get answer() {
            return s.answer;
        },
        get busy() {
            return dialogue.active || s.notice !== undefined;
        },
        get nourEmote() {
            return ctx.emote();
        },
        get fatherIn() {
            return s.fatherIn;
        },
        get fatherEntering() {
            return s.fatherEntering;
        },
        fatherArrived: tent.fatherArrived,
        get newspaperWith() {
            return s.newspaperWith;
        },
        takePamphlet: tent.takePamphlet,
        get pamphletOpen() {
            return s.pamphletOpen;
        },
        closePamphlet: tent.closePamphlet,
        get bookOpen() {
            return s.bookOpen;
        },
        closeBook: ruin.closeBook,
        get notice() {
            return s.notice;
        },
        closeNotice: ctx.closeNotice,
        get mapIconShown() {
            return s.mapStowed;
        },
        takeMapStow: map.takeMapStow,
        mapStowed: map.mapStowed,
        get hasMap() {
            return s.phase !== "tent" && s.phase !== "errand";
        },
        get mapOpen() {
            return s.mapOpen;
        },
        get mapHere() {
            return s.here;
        },
        get mapCursor() {
            return s.cursor;
        },
        moveMapCursor: map.moveMapCursor,
        pointMap: map.pointMap,
        chooseMap: map.chooseMap,
        get unlocked() {
            return s.unlocked;
        },
        unlock: map.unlock,
        get marked() {
            return s.marked;
        },
        huda: errand.huda,
        toggleMap: map.toggleMap,
        markHouse: map.markHouse,
        markCamp: map.markCamp,
        takeTrip: map.takeTrip,
        arrive: ruin.arrive,
        skipOpening: tent.skipOpening,
        get night() {
            return day.night();
        },
        tooDark: day.tooDark,
        layDown: day.layDown,
        get bedtime() {
            return s.bedtime;
        },
        sleep: day.sleep,
        get faintOver() {
            return faintOver(s);
        },
        carryOff() {
            s.fainted = undefined;
            s.beat = undefined;
            day.sleep();
            ctx.say(staminaText.WAKE);
        },
        get openingTime() {
            return tent.openingTime();
        },
        get hint() {
            return hint();
        },
        speak(speaker, text) {
            if (!dialogue.active) ctx.say([{ speaker, text }]);
        },
        kettle: ruin.kettle,
        rubble: ruin.rubble,
        tired: ruin.tired,
        aidServe: aid.serve,
        deliver: aid.deliver,
        supper: aid.supper,
        get aidOpen() {
            return s.aidOpen;
        },
        get tableFilled() {
            return s.aidDelivered;
        },
        trade: trading.trade,

        spendTravel() {
            if (!day.night()) clock.set(clock.day, Math.min(DARK, clock.hour + TRAVEL_HOURS));
        },
        update(dt) {
            tent.tick(dt);
            errand.tickCopy(dt);
            stamina.tick(dt);
            phone.tick();
            aid.tick();
            // The day runs from sunrise to sunset and then holds there until she sleeps: no timer ends it on her.
            if (!day.night()) clock.update(dt);
            if (clock.hour > DARK) clock.set(clock.day, DARK);
            day.tick();
            dialogue.update(dt);
            ctx.afterUpdate(dt);
        }
    };
}
