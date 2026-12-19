---
id: S-language
type: system
status: specced
code:
---

# System: Language (English and Arabic)

- **Player-facing goal (one sentence):** everything the neighbours say, and every sheet and line on screen, can be read in English or Arabic, chosen in the settings sheet.
- **Pillars served:** 3 (the story is set in Gaza and is for the people who live there: Arabic is not an add-on); 4 (sourced facts keep their sources in both languages).
- **Rules:**
  - The game's own module does the work, in `src/i18n/`: a table of the chosen language's messages by id, `{name}` filled from parameters, plurals from `Intl.PluralRules`, numbers from `Intl.NumberFormat`. No library (see "Choosing the approach" below). Code reads a words file through `words(...)` (`words(text).QUEST_ASK`), which gives the chosen language's words and English where there are none, and `src/story/dialogue.ts` puts the lines it picks into the language with `localized`.
  - The English words files are the English locale, as they are now. Another language is a file beside each one, named for the language: `text.ar.ts` beside `text.ts`, `hints.text.ar.ts` beside `hints.text.ts`, and `dialogue/anyday.ar.ts` and `dialogue/moments.ar.ts` in each person's folder. A person's whole content stays in their one folder, and a writer can still work in their own folder.
  - A translated file has the same export names as the English one, each typed from it with `Translated<typeof EN.NAME>` (`src/content/types.ts`), and gives any part of it: a line may give only its `text`, but a choice keeps its `value` and a dialogue set its `id`, because they name it. A counted message gives the plural forms its language has (six in Arabic). It is a words file like the others: it imports only types (`test/content.test.mjs`). A missing or misspelt id is found by the test that every id exists in every language ([#34](https://github.com/ragTechDev/olive-sunrise/issues/34)).
  - English always loads, because it is the fallback: a message missing from the chosen language shows in English and the game carries on. Every other language is loaded only when chosen: `src/i18n/locales/<locale>.ts` gathers its files, so the build makes one chunk of them, fetched by `setLocale` (`src/i18n/load.ts`). A new language is its files, that one-line file and its line in `LOCALES` (named in its own script, with its direction).
  - `<html lang dir>` follow the chosen language; Arabic is `rtl`.
  - **Arabic register:** settled in [#26](https://github.com/ragTechDev/olive-sunrise/issues/26) by the story owner. Translations are written by people, never machine-translated.
- **Message ids:** the path of the words file, then the export name, then a position where there is one. So the id follows the folders, and nobody keeps a list of ids by hand:
  - `npcs.names.NAMES.<id>`: the name shown for a speaker, by person id (`nour` too). `PersonDef.name` is the English one; another language gives its own in one file, `src/npcs/names.<locale>.ts` (the camp's *Um* and *Abu* style is a choice for Arabic).
  - `npcs.<id>.anyday.<n>`: the n-th any-day line of a person (from 0).
  - `npcs.<id>.moments.<set>`: a dialogue set. Each `DialogueSet` gets an `id`, a short name unique within the person (`"ask-maryam"`), which is also the id a set heard once records in the save ([#18](https://github.com/ragTechDev/olive-sunrise/issues/18)). Its lines are `npcs.<id>.moments.<set>.lines.<n>`. The folder gives the id, not `who`.
  - `ch1.opening.<step>.<EXPORT>`, `.<n>` for a line of a scene, `.choices.<value>.label` for a choice in it and `.<field>` for a field of an object: `ch1.opening.errand.HUDA_ASK.2`, `ch1.opening.copy.AMAL_PENCIL.2.choices.warm.label`, `ch1.opening.tent.PAMPHLET.headline`. A list of things with their own `id` (heart events) uses it in place of the number. Shared files keep their name: `ch1.opening.hints.HINT_MAP.touch`, `ch1.opening.errand.favours.SAMI_WAIT.0`.
  - `ui.<EXPORT>` for the screen's own words (`src/ui/text.ts`) and `places.world-map.AREA_NAMES.<area>` for the map. `src/story/messages.ts` works the ids out, and `test/messages.test.mjs` checks them.
  - `systems.<name>.<EXPORT>`: `systems.stamina.AFTER.tired.0`.
  - A words function that builds a string (`questClearing(cleared, goal)`, `mapGot(touch)`) becomes a message with parameters, `{cleared}` and `{goal}`, and a plural form where a count shows.
  - Nour's beats with no words (`text: ""` and an emote) have no message: there is nothing to translate.
- **Inputs and actions used:** the language control in the settings sheet ([#32](https://github.com/ragTechDev/olive-sunrise/issues/32)); the browser's `navigator.languages` on the first visit ([#33](https://github.com/ragTechDev/olive-sunrise/issues/33)).
- **Data needed:** the chosen language in localStorage, apart from the saved game, so a new game keeps it.
- **Edge cases:** a stored language that has no files any more opens in English; a message missing in Arabic shows in English; the typewriter reveals Arabic by grapheme (`Intl.Segmenter`) so joined letters keep their shapes.
- **Definition of done:** the whole of Day 1 plays in English or Arabic, switched in the game, without a crash; Arabic reads right to left with correct letter shaping in every box and sheet; the deploy grows by a few kilobytes; a third language is new files, not new code.
- **Out of scope:** later chapters' translation, voice acting, a translation-management service.

## Choosing the approach

Asked in [#25](https://github.com/ragTechDev/olive-sunrise/issues/25), 19 Dec 2026. Each option was bundled on its own with the game's build tool (Vite 8.4.0, target `es2022`, minified) doing the same job: one message with `{player}` and one Arabic counted message with six forms. The sizes include about 150 bytes of those sample words. For scale, the game's script is 152.9 kB gzipped today.

| Option | Version | Minified | Gzipped | Arabic plurals | Typed ids | A missing id | Last release | Licence, dependencies |
|---|---|---|---|---|---|---|---|---|
| **Custom module** | – | 0.7 kB | **0.45 kB** | `Intl.PluralRules`, all six | yes, from the English file's type | falls back to English, then the id | – | ours, none |
| `rosetta` | 1.1.0 | 1.7 kB | 0.84 kB | none: write a function per message | no | empty string | Jun 2020 | MIT, 2 (`dlv`, `templite`) |
| `typesafe-i18n` | 5.27.1 | 2.2 kB | 1.21 kB | `Intl.PluralRules` | yes, but only through its generator, a watcher that writes typed files | a type error | Feb 2026 | MIT, none |
| `node-polyglot` | 2.6.0 | 22.7 kB | 7.52 kB | its own table, six forms | no | the id, and a console warning | Jul 2024 | BSD-2-Clause, 3 (`hasown`, `object.entries`, `warning`) |
| `i18next` | 27.2.13 | 51.7 kB | 16.39 kB | `Intl.PluralRules`, `_zero` to `_other` keys | yes, by declaring the resources' type | fallback language, then the id | Dec 2026 | MIT, none |

None has an install script, and each has a release older than three days, so all pass `minimumReleaseAge`. The custom module wins on every count that matters here: it is the smallest, adds no dependency, types its ids from the English file without a generator, and falls back to English. The browser already does the hard parts (`Intl.PluralRules`, `Intl.NumberFormat`, `Intl.Segmenter`). `rosetta` is close in size but has no plurals and no release since 2020; `typesafe-i18n` needs a generator step in the build; `i18next` and `node-polyglot` cost tens of times more for features this game does not use.

**Where the files live:** a file per language beside each English words file, not one tree per language (`src/content/<locale>/`). The code is split so each person can work in their own folder (`AGENTS.md`), and a person's look, schedule and words already sit together in `src/npcs/<id>/`; a tree per language would split them again. A translator finds every file of a language with one pattern (`*.ar.ts`), and lazy loading keeps the other language out of the download just as a separate tree would.
