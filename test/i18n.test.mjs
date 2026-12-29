// The game's languages (src/i18n/, docs/systems/language.md): English is always there, another language gives what it has, and anything it
// lacks shows in English. The build's loading (`load.ts`) needs Vite, so these register words files by hand, as the loader would.
import assert from "node:assert/strict";
import test from "node:test";
import { LOCALES, applyToPage, isLocale, locale, localized, register, t, use, words } from "../src/i18n/index.ts";
import { englishPathOf, filesOf } from "../src/i18n/load.ts";
import { linesFor } from "../src/story/dialogue.ts";
import { fill, format, plural } from "../src/story/tokens.ts";
import { NAME_OF, nameOf } from "../src/npcs/index.ts";
import * as maryam from "../src/npcs/maryam/dialogue/moments.ts";
import * as dalia from "../src/npcs/dalia/dialogue/anyday.ts";
import * as mapText from "../src/places/world-map/text.ts";
import * as campText from "../src/places/camp/text.ts";
import { MAP_AREAS } from "../src/places/index.ts";

// A words file of the shapes the game uses, standing in for one under `src/`.
const english = {
    QUEST: "Take the kettle to Yousef.",
    HINT: { touch: "Press A.", keys: "Press Space." },
    TALK: [
        { speaker: "huda", text: "{player}! An errand?" },
        { speaker: "nour", text: "", emote: "question" },
        { speaker: "huda", text: "Will you?", choices: [{ label: "Yes.", value: "warm" }] }
    ],
    PIECES: { one: "{count} piece", other: "{count} pieces" }
};
register({ path: "src/chapters/ch1/opening/test/text.ts", exports: english });
register({ path: "src/npcs/maryam/dialogue/moments.ts", exports: maryam });
register({ path: "src/npcs/dalia/dialogue/anyday.ts", exports: dalia });
register({ path: "src/npcs/names.ts", exports: { NAMES: NAME_OF } });
register({ path: "src/places/world-map/text.ts", exports: mapText });
register({ path: "src/places/camp/text.ts", exports: campText });

const arabic = {
    path: "src/chapters/ch1/opening/test/text.ts",
    exports: {
        QUEST: "خذ الإبريق إلى يوسف.",
        TALK: [{ text: "{player}! مشوار؟" }, {}, { text: "هل ستفعلين؟", choices: [{ label: "نعم.", value: "warm" }] }],
        PIECES: { zero: "لا قطع", one: "قطعة", two: "قطعتان", few: "{count} قطع", many: "{count} قطعة", other: "{count} قطعة" }
    }
};
const names = { path: "src/npcs/names.ts", exports: { NAMES: { nour: "نور", huda: "هدى" } } };
const text = words(english);

test("English is the words files as written, and nothing has to load for it", () => {
    use("en");
    assert.equal(locale(), "en");
    assert.equal(text.QUEST, english.QUEST);
    assert.equal(text.TALK, english.TALK, "the very same lines, not a copy");
    assert.equal(t("ch1.opening.test.QUEST"), undefined);
});

test("in another language a message shows in its words, with the rest of the line as written", () => {
    use("ar", [arabic]);
    assert.equal(text.QUEST, "خذ الإبريق إلى يوسف.");
    assert.deepEqual(text.TALK, [
        { speaker: "huda", text: "{player}! مشوار؟" },
        { speaker: "nour", text: "", emote: "question" },
        { speaker: "huda", text: "هل ستفعلين؟", choices: [{ label: "نعم.", value: "warm" }] }
    ]);
    assert.equal(text.TALK, text.TALK, "translated once, not every time it is read");
    assert.equal(localized(english.TALK), text.TALK, "a value from a words file is found by what it is");
    use("en");
});

test("a message the language does not give shows in English, and the game carries on", () => {
    use("ar", [arabic]);
    assert.deepEqual(text.HINT, english.HINT);
    assert.equal(localized({ not: "from a words file" }).not, "from a words file");
    use("en");
});

test("what people say and the names they go under come from the language in use", () => {
    const errand = { chapter: 1, phase: "errand" };
    use("ar", [
        names,
        { path: "src/npcs/maryam/dialogue/moments.ts", exports: { moments: [{ id: "flour-sack", lines: ["خريطة؟"] }] } },
        { path: "src/npcs/dalia/dialogue/anyday.ts", exports: { lines: ["الحبال"] } }
    ]);
    assert.equal(linesFor("maryam", errand).lines[0], "خريطة؟");
    assert.match(linesFor("maryam", { ...errand, phase: "map" }).lines[0], /scarf for the dust/, "a set it does not give stays English");
    assert.ok(linesFor("dalia", errand).lines.includes("الحبال"));
    assert.equal(nameOf("huda"), "هدى");
    assert.equal(nameOf("yousef"), "Yousef", "a name it does not give is the English");
    assert.equal(fill("{player}! مشوار؟"), "نور! مشوار؟");
    use("en");
    assert.equal(nameOf("huda"), "Huda");
    assert.equal(fill("{player}!"), "Nour!");
});

test("Arabic counts pick each of its six plural forms, and numbers are written its way", () => {
    use("ar", [arabic]);
    const forms = [0, 1, 2, 3, 11, 100].map((n) => new Intl.PluralRules("ar").select(n));
    assert.deepEqual(forms, ["zero", "one", "two", "few", "many", "other"]);
    const ar = (n) => new Intl.NumberFormat("ar", { useGrouping: false }).format(n);
    assert.deepEqual(
        [0, 1, 2, 3, 11, 100].map((n) => plural(text.PIECES, n)),
        ["لا قطع", "قطعة", "قطعتان", `${ar(3)} قطع`, `${ar(11)} قطعة`, `${ar(100)} قطعة`]
    );
    assert.equal(format("{found}/{goal}", { found: 2, goal: 3 }), `${ar(2)}/${ar(3)}`);
    use("en");
    assert.equal(plural(english.PIECES, 1), "1 piece");
    assert.equal(format("{price} coins", { price: 1200 }), "1200 coins", "no grouping, as before");
});

test("the page reads in the language's direction", () => {
    const root = { lang: "", dir: "" };
    applyToPage(root, "ar");
    assert.deepEqual(root, { lang: "ar", dir: "rtl" });
    applyToPage(root, "en");
    assert.deepEqual(root, { lang: "en", dir: "ltr" });
});

test("each language is named in its own script, and only those are languages", () => {
    assert.equal(LOCALES.ar.name, "العربية");
    assert.equal(LOCALES.en.name, "English");
    assert.ok(isLocale("ar") && isLocale("en"));
    assert.ok(!isLocale("fr") && !isLocale("toString") && !isLocale(undefined));
});

test("a language's file is read as the English file beside it", () => {
    assert.equal(englishPathOf("/src/chapters/ch1/opening/errand/text.ar.ts"), "/src/chapters/ch1/opening/errand/text.ts");
    assert.equal(englishPathOf("/src/chapters/ch1/opening/errand/favours.text.ar.ts"), "/src/chapters/ch1/opening/errand/favours.text.ts");
    assert.equal(englishPathOf("/src/npcs/huda/dialogue/moments.ar.ts"), "/src/npcs/huda/dialogue/moments.ts");
    assert.deepEqual(filesOf({ "/src/ui/text.ar.ts": { SKIP: "تخطَّ" } }), [{ path: "/src/ui/text.ts", exports: { SKIP: "تخطَّ" } }]);
});

test("a place's name on the map follows the language chosen after the module loaded", () => {
    const camp = MAP_AREAS.find((a) => a.id === "camp");
    use("en");
    assert.equal(camp.name, "Tent City");
    // The camp's label is `{camp}`: a language names the camp in its own file, and the player's choice still comes first.
    use("ar", [{ path: "src/places/camp/text.ts", exports: { NAME: "مدينة الخيام" } }]);
    assert.equal(camp.name, "مدينة الخيام");
    assert.equal(MAP_AREAS.find((a) => a.id === "house").name, "Fig Lane", "a name it lacks stays English");
    use("en");
    assert.equal(camp.name, "Tent City");
});
