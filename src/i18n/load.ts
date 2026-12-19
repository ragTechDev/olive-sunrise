// Finds the words files in the build: every English one, which is in the game already, and each language's files, which are fetched only
// when that language is chosen: `locales/<locale>.ts` gathers them, so the build makes one chunk per language. Browser only: Node has
// no `import.meta.glob`, and the tests use `register` and `use` from `./index.ts` directly.
import { NAME_OF } from "../npcs/index.ts";
import { DEFAULT_LOCALE, applyToPage, register, use, type Locale, type WordsFile } from "./index.ts";

type Modules = Record<string, Readonly<Record<string, unknown>>>;
type Lazy = Record<string, () => Promise<{ default: Modules }>>;

// English is in the game already, so these are the same modules the rules import; a language's files (`*.ar.ts`) are left out.
const english = (
    import.meta.env
        ? import.meta.glob(
              ["/src/**/text.ts", "/src/**/*.text.ts", "/src/content/*.ts", "/src/npcs/*/dialogue/*.ts", "!/src/**/*.[a-z][a-z].ts"],
              {
                  eager: true
              }
          )
        : {}
) as Modules;
const locales = (import.meta.env ? import.meta.glob("./locales/*.ts") : {}) as Lazy;

/** A language's file: `text.ar.ts`, `favours.text.ar.ts`, `moments.ar.ts`. Its path is given as the English file's, for its id. */
export const LOCALE_FILE = /\.([a-z]{2})\.ts$/;
export const englishPathOf = (path: string): string => path.replace(LOCALE_FILE, ".ts");

/** One language's files, as `locales/<locale>.ts` gathers them, each given the English file's path. */
export const filesOf = (gathered: Modules): WordsFile[] =>
    Object.entries(gathered).map(([path, exports]) => ({ path: englishPathOf(path), exports }));

let registered = false;
function registerEnglish() {
    if (registered) return;
    registered = true;
    for (const [path, exports] of Object.entries(english)) register({ path, exports });
    // The names people are shown under: `PersonDef.name` is the English, and a language gives its own in `src/npcs/names.<locale>.ts`.
    register({ path: "/src/npcs/names.ts", exports: { NAMES: NAME_OF } });
}

/** Loads a language and shows its words from now on; the page's `lang` and `dir` follow. English loads nothing. */
export async function setLocale(locale: Locale = DEFAULT_LOCALE): Promise<void> {
    registerEnglish();
    // A language with no files yet (or English) shows in English, read in its own direction.
    const gather = locales[`./locales/${locale}.ts`];
    use(locale, gather ? filesOf((await gather()).default) : []);
    applyToPage(document.documentElement, locale);
}
