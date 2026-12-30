// The customization screen (docs/systems/player-choice.md): Nour by default, the kit's own values only, the modest range under a headscarf and
// every value without one, a gender whose words fill the lines, and a look chosen there surviving the cleaning a save gets. The screen itself is
// HTML; what it shows is `customizeView`, tested here with no DOM.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { buildAvatar, resolveAvatarConfig } from "@ragtechdev/pixel-sprites";
import {
    allowedValues,
    cleanChoice,
    cleanLook,
    controlApplies,
    DEFAULT_PICK,
    effectivePick,
    GENDERS,
    isNour,
    LOOK_CONTROLS,
    lookOf,
    NOUR_LOOK,
    pickForGender,
    pickOf,
    playerGender,
    playerLook,
    sameLook,
    setPick,
    setPlayerChoice,
    startPick,
    stepPick
} from "../src/player/index.ts";
import { fill, PRONOUN_TOKENS } from "../src/story/tokens.ts";
import { customizeView } from "../src/ui/view.ts";
import * as playerText from "../src/player/text.ts";

const UNCOVERED = { ...DEFAULT_PICK, scarf: "off" };
/** Every value of every control, set on Nour with her scarf and without it. */
const every = () =>
    [DEFAULT_PICK, UNCOVERED].flatMap((base) =>
        LOOK_CONTROLS.flatMap((control) => control.values.map((value) => ({ control, value, pick: { ...base, [control.id]: value } })))
    );

test("Nour's own pick makes exactly her look, and her hair stays under the scarf", () => {
    assert.deepEqual(lookOf(DEFAULT_PICK), NOUR_LOOK);
    assert.deepEqual(lookOf(), NOUR_LOOK);
    assert.deepEqual(cleanLook(NOUR_LOOK), NOUR_LOOK);
    assert.deepEqual(lookOf(pickOf(NOUR_LOOK)), NOUR_LOOK);
    assert.ok(isNour(undefined) && isNour({}) && isNour({ look: NOUR_LOOK, name: "Layla" }));
    assert.ok(!isNour({ gender: "man" }));
    assert.ok(!isNour({ look: lookOf(UNCOVERED) }));
});

test("every value is one the kit keeps, and every control and value has a name on screen", () => {
    for (const { control, value, pick } of every()) {
        const look = lookOf(pick);
        const resolved = resolveAvatarConfig(look);
        for (const [field, v] of Object.entries(look))
            assert.equal(resolved[field] ?? resolved.clothesColor, v, `${control.id}=${value}: the kit keeps ${field}=${v}`);
        assert.equal(resolved.topStyle, "top", "always a top");
        assert.notEqual(resolved.bottomStyle, "none", "always a bottom");
    }
    for (const control of LOOK_CONTROLS) {
        assert.ok(control.values.length >= 2, `${control.id} offers a choice`);
        assert.equal(new Set(control.values).size, control.values.length, `${control.id}: values are unique`);
        assert.ok(playerText.CONTROLS[control.id], `${control.id} has a label`);
        for (const v of control.values) assert.ok(playerText.VALUES[control.id]?.[v], `${control.id}/${v} has a label`);
        for (const v of control.covered ?? []) assert.ok(control.values.includes(v), `${control.id}: ${v} is one of its values`);
    }
    for (const g of GENDERS) assert.ok(playerText.GENDERS[g] && playerText.PRONOUNS[g], `${g} has a name and its words`);
});

test("under a headscarf the clothes keep to the modest range; without one, every value is open", () => {
    for (const { control, value, pick } of every()) {
        const look = resolveAvatarConfig(lookOf(pick));
        if (look.hairAccessory !== "headscarf") continue;
        assert.equal(look.sleeveLength, "long", `${control.id}=${value}: long sleeves`);
        assert.ok(["hip", "tunic"].includes(look.topLength), `${control.id}=${value}: past the hips`);
        assert.ok(["ankle", "floor"].includes(look.bottomLength), `${control.id}=${value}: to the ankle`);
        assert.ok(
            ["round", "shirt", "polo", "henley", "mock", "turtleneck"].includes(look.collar),
            `${control.id}=${value}: a modest neckline`
        );
    }
    for (const id of ["sleeves", "topLength", "bottomLength", "collar"]) {
        const control = LOOK_CONTROLS.find((c) => c.id === id);
        assert.deepEqual(allowedValues(DEFAULT_PICK, id), control.covered, `${id}: the modest range under the scarf`);
        assert.deepEqual(allowedValues(UNCOVERED, id), control.values, `${id}: everything without it`);
    }
    // A short sleeve chosen without the scarf comes back when it is taken off again: the pick keeps it, the look shows the modest one.
    const short = setPick(UNCOVERED, "sleeves", "short");
    assert.equal(lookOf(short).sleeveLength, "short");
    const covered = { ...short, scarf: "on" };
    assert.equal(lookOf(covered).sleeveLength, "long");
    assert.equal(lookOf({ ...covered, scarf: "off" }).sleeveLength, "short");
    assert.equal(setPick(DEFAULT_PICK, "sleeves", "short"), DEFAULT_PICK, "a value outside the range is not set");
});

test("the hair shows only without the scarf, and its rows follow its length", () => {
    assert.equal(controlApplies(DEFAULT_PICK, "hairLength"), false);
    assert.equal(controlApplies(DEFAULT_PICK, "scarfStyle"), true);
    assert.equal(controlApplies(UNCOVERED, "hairLength"), true);
    assert.equal(controlApplies(UNCOVERED, "scarfStyle"), false);
    const shaved = { ...UNCOVERED, hairLength: "bald" };
    for (const id of ["hairFront", "hairBack", "hairColor", "hairTexture", "tie"]) assert.equal(controlApplies(shaved, id), false, id);
    const ear = { ...UNCOVERED, hairLength: "ear", hairBack: "looseU" };
    assert.equal(effectivePick(ear).hairBack, "looseBlunt", "a style the length cannot have settles to one it can");
    assert.equal(controlApplies(ear, "hairBack"), false, "one style only: no row");
    assert.ok(customizeView({ mode: "own", tab: "hair", pick: DEFAULT_PICK, gender: "woman" }, false).aside, "a line in place of the hair");
    const tied = { ...UNCOVERED, hairBack: "highPonytailMiddle", tie: "bow", accessoryColor: "pink" };
    assert.equal(lookOf(tied).hairAccessory, "bow");
    assert.equal(lookOf(tied).hairAccessoryColor, "pink");
    assert.equal(lookOf({ ...tied, hairBack: "looseU" }).hairAccessory, "none", "loose hair has no tie");
});

test("a look chosen on the screen survives the cleaning a save gets", () => {
    try {
        for (const { control, value, pick } of every()) {
            const look = lookOf(pick);
            assert.deepEqual(cleanLook(look), look, `${control.id}=${value}`);
            assert.deepEqual(cleanLook(JSON.parse(JSON.stringify(look))), look, `${control.id}=${value}: through JSON`);
        }
        const mine = lookOf({
            ...UNCOVERED,
            hairLength: "midBack",
            hairTexture: "coiled",
            bottom: "skirt",
            skirtShape: "pleated",
            topColor: "purple"
        });
        setPlayerChoice({ look: mine, gender: "fluid" });
        assert.deepEqual(playerLook(), mine);
        assert.equal(playerGender(), "fluid");
    } finally {
        setPlayerChoice();
    }
});

test("nothing but the kit's own values gets in: a typed colour, an image, or no clothes falls back to Nour's", () => {
    assert.equal(cleanLook({ ...NOUR_LOOK, topColor: "#ff00ff" }).topColor, NOUR_LOOK.topColor);
    assert.equal(cleanLook({ ...NOUR_LOOK, skinTone: "url(x.png)" }).skinTone, NOUR_LOOK.skinTone);
    assert.equal(cleanLook({ ...NOUR_LOOK, topStyle: "none" }).topStyle, "top");
    assert.equal(cleanLook({ ...NOUR_LOOK, bottomStyle: "none" }).bottomStyle, NOUR_LOOK.bottomStyle);
    assert.equal(cleanLook({ ...NOUR_LOOK, sleeveLength: "short" }).sleeveLength, "long", "short sleeves under a scarf are made modest");
    assert.deepEqual(cleanLook("junk"), NOUR_LOOK);
    assert.equal(cleanChoice({ gender: "robot" }).gender, undefined);
    assert.equal(cleanChoice({ gender: "woman" }).gender, undefined, "the default is not kept");
    assert.equal(cleanChoice({ gender: "man" }).gender, "man");
});

test("the words follow the gender: she, he or they, a daughter, a son or a child", () => {
    const line = "{They} brought {their} {sibling} supper; whose {child}? {player}.";
    try {
        assert.equal(fill(line), "She brought her sister supper; whose daughter? Nour.");
        setPlayerChoice({ gender: "man" });
        assert.equal(fill(line), "He brought his brother supper; whose son? Nour.");
        setPlayerChoice({ gender: "fluid", name: "Sam" });
        assert.equal(fill(line), "They brought their sibling supper; whose child? Sam.");
        for (const g of GENDERS)
            assert.deepEqual(Object.keys(playerText.PRONOUNS[g]).sort(), [...PRONOUN_TOKENS].sort(), `${g}: every word`);
    } finally {
        setPlayerChoice();
    }
});

test("a gender starts from a look of its own, but never undoes what the player made", () => {
    const deep = { ...DEFAULT_PICK, skin: "deep", eyes: "hazel" };
    const man = pickForGender(deep, "woman", "man");
    assert.deepEqual(man, startPick("man", deep));
    assert.equal(man.skin, "deep", "the skin stays");
    assert.equal(lookOf(man).hairAccessory, "none");
    const mine = stepPick(man, "topColor", 1);
    assert.deepEqual(pickForGender(mine, "man", "fluid"), mine, "a look the player changed stays theirs");
    for (const g of GENDERS)
        assert.ok(sameLook(cleanLook(lookOf(startPick(g))), lookOf(startPick(g))), `${g} starts on a look the kit keeps`);
    assert.notEqual(
        String(buildAvatar(lookOf(startPick("man"))).px),
        String(buildAvatar(NOUR_LOOK).px),
        "a man does not start looking like Nour"
    );
});

test("the arrows step round only the values open now", () => {
    const skins = allowedValues(DEFAULT_PICK, "skin");
    const at = skins.indexOf(DEFAULT_PICK.skin);
    assert.equal(stepPick(DEFAULT_PICK, "skin", 1).skin, skins[(at + 1) % skins.length]);
    let pick = DEFAULT_PICK;
    for (let i = 0; i < skins.length; i += 1) pick = stepPick(pick, "skin", 1);
    assert.deepEqual(pick, DEFAULT_PICK, "all the way round");
    const collars = allowedValues(DEFAULT_PICK, "collar");
    pick = DEFAULT_PICK;
    for (let i = 0; i < 40; i += 1) {
        pick = stepPick(pick, "collar", 1);
        assert.ok(collars.includes(pick.collar), "under a scarf, only modest necklines");
    }
});

test("the screen: Nour with her note and no rows, or tabs of rows named for a screen reader", () => {
    const nour = customizeView({ mode: "nour", tab: "body", pick: DEFAULT_PICK, gender: "woman" }, false);
    assert.equal(nour.rows.length, 0);
    assert.equal(nour.nourNote, playerText.NOUR_NOTE);
    assert.match(nour.nourNote, /inspired by one of the people who made this game/);
    const body = customizeView({ mode: "own", tab: "body", pick: DEFAULT_PICK, gender: "fluid" }, false);
    assert.deepEqual(
        body.tabs.map((t) => [t.id, t.selected]),
        [
            ["body", true],
            ["hair", false],
            ["clothes", false]
        ]
    );
    assert.equal(body.rows[0].id, "gender");
    assert.equal(body.rows[0].value, playerText.GENDERS.fluid);
    assert.equal(body.rows[1].label, playerText.CONTROLS.skin);
    assert.equal(body.rows[1].previous, `Previous ${playerText.CONTROLS.skin}`);
    const clothes = customizeView({ mode: "own", tab: "clothes", pick: UNCOVERED, gender: "woman" }, true);
    const sleeves = clothes.rows.find((r) => r.id === "sleeves");
    assert.equal(sleeves.kind, "slider");
    assert.equal(sleeves.options.length, 4);
    assert.equal(sleeves.value, playerText.VALUES.sleeves.long);
    assert.equal(
        customizeView({ mode: "own", tab: "clothes", pick: DEFAULT_PICK, gender: "woman" }, true).rows.find((r) => r.id === "sleeves")
            .fixed,
        true
    );
    assert.equal(clothes.keys, playerText.KEYS.touch);
    const dress = { ...UNCOVERED, tuck: "onePiece" };
    assert.equal(
        customizeView({ mode: "own", tab: "clothes", pick: dress, gender: "woman" }, false).rows.some((r) => r.id === "bottomColor"),
        false,
        "no bottom colour under a dress"
    );
});

test("the words for the screen say nothing of faith: a headscarf is a choice like any other", () => {
    const words = JSON.stringify(playerText).toLowerCase();
    for (const w of ["muslim", "christian", "islam", "religio", "faith", "modest", "hijab", "pray"]) assert.ok(!words.includes(w), w);
});

test("the screen keeps every key it hears from the game, and puts the choice in use only on Begin", () => {
    const sheet = readFileSync(new URL("../src/ui/CustomizeSheet.ts", import.meta.url), "utf8");
    assert.match(sheet, /addEventListener\("keydown", \(e\) => \{\s*e\.stopPropagation\(\)/, "keydown stops at the screen");
    assert.match(sheet, /addEventListener\("keyup", stop\)/, "and keyup");
    assert.doesNotMatch(sheet, /innerHTML/, "words go in as text");
    assert.equal(sheet.match(/setPlayerChoice\(/g)?.length, 1, "one place puts the choice in use");
});
