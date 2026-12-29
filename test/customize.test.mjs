// The customization screen's look (docs/systems/player-choice.md): fixed options from the kit, the default exactly today's Nour, and a look
// chosen there surviving the cleaning a save gets. The screen itself is HTML; what it shows is `customizeView`, tested here with no DOM.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { clothesPalettes, resolveAvatarConfig } from "@ragtechdev/pixel-sprites";
import {
    cleanLook,
    DEFAULT_PICK,
    LOOK_ROWS,
    lookOf,
    NOUR_LOOK,
    pickOf,
    playerLook,
    rowApplies,
    setPlayerChoice,
    stepPick
} from "../src/player/index.ts";
import { customizeView } from "../src/ui/view.ts";
import * as playerText from "../src/player/text.ts";

const every = () =>
    LOOK_ROWS.flatMap((row) => row.options.map((option) => ({ row, option, pick: { ...DEFAULT_PICK, [row.id]: option.id } })));

test("the default pick is exactly today's Nour", () => {
    assert.deepEqual(lookOf(DEFAULT_PICK), NOUR_LOOK);
    assert.deepEqual(lookOf(), NOUR_LOOK);
    assert.deepEqual(pickOf(NOUR_LOOK), DEFAULT_PICK);
    for (const row of LOOK_ROWS)
        for (const [part, value] of Object.entries(row.options[0].parts)) assert.equal(NOUR_LOOK[part], value, `${row.id}: ${part}`);
});

test("every option is a part or a palette name the kit already has, and keeps her in modest everyday clothes", () => {
    for (const { row, option, pick } of every()) {
        const look = lookOf(pick);
        const resolved = resolveAvatarConfig(look);
        for (const [part, value] of Object.entries(option.parts))
            assert.equal(
                resolved[part] ?? (part.endsWith("Color") ? resolved.clothesColor : undefined),
                value,
                `${row.id}/${option.id}: the kit keeps ${part} = ${value}`
            );
        assert.equal(resolved.hairAccessory, "headscarf", `${row.id}/${option.id}: a headscarf`);
        assert.equal(resolved.sleeveLength, "long", `${row.id}/${option.id}: long sleeves`);
        assert.ok(["ankle", "floor"].includes(resolved.bottomLength), `${row.id}/${option.id}: to the ankle`);
        assert.notEqual(resolved.shoeStyle, "none", `${row.id}/${option.id}: shod`);
    }
    for (const row of LOOK_ROWS)
        for (const option of row.options)
            for (const part of ["topColor", "bottomColor", "hairAccessoryColor"])
                if (option.parts[part]) {
                    assert.ok(Object.hasOwn(clothesPalettes, option.parts[part]), `${option.parts[part]} is a kit palette`);
                    assert.ok(!["pink", "purple"].includes(option.parts[part]), "earthy colours only");
                }
});

test("each row's options are distinct, and every option has a name on screen", () => {
    for (const row of LOOK_ROWS) {
        assert.ok(row.options.length >= 2, `${row.id} offers a choice`);
        assert.equal(new Set(row.options.map((o) => o.id)).size, row.options.length, `${row.id}: ids are unique`);
        assert.ok(playerText.ROWS[row.id], `${row.id} has a label`);
        for (const option of row.options) assert.ok(playerText.OPTIONS[row.id]?.[option.id], `${row.id}/${option.id} has a label`);
    }
});

test("a look chosen on the screen survives the cleaning a save gets, and comes back as the same pick", () => {
    try {
        for (const { row, option, pick } of every()) {
            const look = lookOf(pick);
            assert.deepEqual(cleanLook(look), look, `${row.id}/${option.id}`);
            assert.deepEqual(pickOf(look), pick, `${row.id}/${option.id}`);
            setPlayerChoice({ look });
            assert.deepEqual(playerLook(), look);
        }
        const mixed = lookOf({
            skin: "deep",
            eyes: "hazel",
            scarf: "throwback",
            scarfColor: "white",
            clothes: "dress",
            top: "red",
            shoes: "boots"
        });
        setPlayerChoice({ look: JSON.parse(JSON.stringify(mixed)) });
        assert.deepEqual(playerLook(), mixed, "a whole look, through JSON as a save keeps it");
    } finally {
        setPlayerChoice();
    }
});

test("nothing but the fixed options gets in: a typed colour, an image, or half of an outfit falls back to the default", () => {
    assert.equal(cleanLook({ ...NOUR_LOOK, topColor: "#ff00ff" }).topColor, NOUR_LOOK.topColor);
    assert.equal(cleanLook({ ...NOUR_LOOK, topColor: "pink" }).topColor, NOUR_LOOK.topColor, "a kit colour the screen does not offer");
    assert.equal(cleanLook({ ...NOUR_LOOK, skinTone: "url(x.png)" }).skinTone, NOUR_LOOK.skinTone);
    assert.equal(cleanLook({ ...NOUR_LOOK, sleeveLength: "short" }).sleeveLength, "long", "a part no row offers stays as she is");
    assert.deepEqual(cleanLook({ ...NOUR_LOOK, tuck: "onePiece" }), NOUR_LOOK, "a dress top over trousers is no outfit on the list");
    assert.deepEqual(cleanLook("junk"), NOUR_LOOK);
});

test("the arrows step round a row's options, and trousers have no colour under a long dress", () => {
    const skins = LOOK_ROWS.find((r) => r.id === "skin").options.map((o) => o.id);
    assert.equal(stepPick(DEFAULT_PICK, "skin", 1).skin, skins[1]);
    assert.equal(stepPick(DEFAULT_PICK, "skin", -1).skin, skins.at(-1), "back from the first goes round to the last");
    let pick = DEFAULT_PICK;
    for (let i = 0; i < skins.length; i += 1) pick = stepPick(pick, "skin", 1);
    assert.deepEqual(pick, DEFAULT_PICK, "all the way round");
    assert.equal(rowApplies(DEFAULT_PICK, "bottom"), true);
    const dress = stepPick(DEFAULT_PICK, "clothes", 1);
    assert.equal(dress.clothes, "dress");
    assert.equal(rowApplies(dress, "bottom"), false);
    assert.equal(customizeView(dress, false).rows.find((r) => r.id === "bottom").value, playerText.NOT_WORN);
});

test("the screen shows each row with its option's name, where it is in the list, and buttons named for a screen reader", () => {
    const view = customizeView(DEFAULT_PICK, false);
    assert.equal(view.rows.length, LOOK_ROWS.length);
    const skin = view.rows[0];
    assert.equal(skin.label, playerText.ROWS.skin);
    assert.equal(skin.value, playerText.OPTIONS.skin.tan);
    assert.equal(skin.index, 0);
    assert.equal(skin.count, LOOK_ROWS[0].options.length);
    assert.equal(skin.previous, `Previous ${playerText.ROWS.skin}`);
    assert.equal(skin.next, `Next ${playerText.ROWS.skin}`);
    assert.equal(view.keys, playerText.KEYS.keys);
    assert.equal(customizeView(DEFAULT_PICK, true).keys, playerText.KEYS.touch);
});

test("the screen keeps every key it hears from the game, and puts the look in use only on Begin", () => {
    const sheet = readFileSync(new URL("../src/ui/CustomizeSheet.ts", import.meta.url), "utf8");
    assert.match(sheet, /addEventListener\("keydown", \(e\) => \{\s*e\.stopPropagation\(\)/, "keydown stops at the screen");
    assert.match(sheet, /addEventListener\("keyup", stop\)/, "and keyup");
    assert.doesNotMatch(sheet, /innerHTML/, "words go in as text");
    assert.equal(sheet.match(/setPlayerChoice\(/g)?.length, 1, "one place puts the choice in use");
});

test("a name typed on the screen is told apart as empty, too long or holding a character a name may not hold", async () => {
    const { nameProblem } = await import("../src/player/index.ts");
    const { NAME_MAX } = await import("../src/player/tuning.ts");
    for (const good of ["Nour", "  Layla  ", "نور", "Umm Ali", "O'Neill-Haddad", "a".repeat(NAME_MAX), "مخيم البحر"])
        assert.equal(nameProblem(good), undefined, good);
    for (const empty of ["", "   ", "\t"]) assert.equal(nameProblem(empty), "empty", JSON.stringify(empty));
    assert.equal(nameProblem("a".repeat(NAME_MAX + 1)), "long");
    assert.equal(nameProblem("Camp of the Olive Grove"), "long");
    for (const bad of ["{player}", "<b>Nour</b>", "Nour1", "-Nour", "Nour!", "Tent City 2", "{camp}"])
        assert.equal(nameProblem(bad), "letters", bad);
});

test("Begin keeps nothing while a name is wrong, says which, and keeps a name left at its default out of the save", async () => {
    const { confirmChoice } = await import("../src/player/index.ts");
    const defaults = { name: "Nour", camp: "Tent City" };
    const look = lookOf({ ...DEFAULT_PICK, skin: "deep" });
    assert.deepEqual(confirmChoice(look, { name: "", camp: "x".repeat(40) }, defaults), {
        ok: false,
        problems: { name: "empty", camp: "long" }
    });
    assert.deepEqual(confirmChoice(look, { name: "Layla", camp: "{player}" }, defaults), { ok: false, problems: { camp: "letters" } });
    assert.deepEqual(
        confirmChoice(look, { name: " Nour ", camp: "Tent City" }, defaults),
        { ok: true, choice: { look } },
        "defaults are not kept"
    );
    assert.deepEqual(confirmChoice(look, { name: "  Umm   Ali ", camp: "Sea Camp" }, defaults), {
        ok: true,
        choice: { look, name: "Umm Ali", camp: "Sea Camp" }
    });
    assert.deepEqual(confirmChoice({ ...look, topColor: "#ff00ff" }, { name: "Nour", camp: "Tent City" }, defaults).choice.look, look);
});

test("the message beside a wrong field names the limit, and a field that is right has none", () => {
    const view = customizeView(DEFAULT_PICK, false, { name: "long", camp: "letters" });
    assert.equal(view.names.name.problem, "At most 16 letters.");
    assert.equal(view.names.camp.problem, playerText.NAME_PROBLEMS.letters);
    assert.equal(customizeView(DEFAULT_PICK, false, { name: "empty" }).names.camp.problem, "");
    assert.equal(view.names.name.label, playerText.NAME_LABEL);
    assert.equal(view.names.camp.label, playerText.CAMP_LABEL);
    assert.match(view.names.note, /16/);
});

test("a name is only ever text: a token typed in one is never filled, and the lines round it are left alone", async () => {
    const { fill } = await import("../src/story/tokens.ts");
    assert.equal(fill("Thank you, {player}, from {camp}.", "{camp}", "{player}"), "Thank you, {camp}, from {player}.", "one pass");
    assert.equal(fill("{player}", "<b>x</b>", "C"), "<b>x</b>", "markup is left as letters, for textContent to show");
    const sheet = readFileSync(new URL("../src/ui/CustomizeSheet.ts", import.meta.url), "utf8");
    assert.doesNotMatch(sheet, /innerHTML|insertAdjacentHTML|outerHTML/);
});

test("the name fields suit a phone's keyboard: no zoom on focus, a capital per word, no autocorrect, and room to paste", () => {
    const sheet = readFileSync(new URL("../src/ui/CustomizeSheet.ts", import.meta.url), "utf8");
    for (const attr of [
        /autocapitalize", "words"/,
        /autocorrect", "off"/,
        /autocomplete = "off"/,
        /spellcheck = false/,
        /dir = "auto"/,
        /enterKeyHint/,
        /maxLength =/
    ])
        assert.match(sheet, attr);
    const css = readFileSync(new URL("../src/ui/CustomizeSheet.css", import.meta.url), "utf8");
    assert.match(css, /\.customize__input \{[^}]*font: max\(16px,/, "16px or more, so Safari does not zoom in");
    assert.match(css, /\.customize__input \{[^}]*user-select: text/, "text can be selected in a field though not on the sheet");
});

test("the message of a wrong field reads on the paper", async () => {
    const { contrast, theme } = await import("../src/theme.ts");
    assert.ok(contrast(theme.redPen, theme.paper) >= 4.5);
    assert.ok(contrast(theme.ink, theme.paperLight) >= 7, "the typed name in its field");
});
