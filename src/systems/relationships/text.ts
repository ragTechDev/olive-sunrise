// The neighbours who have hearts, and the names they are shown under. More join as the cast grows.
import type { Friend } from "../../content/types.ts";

/** Nour's own family: they have no hearts. */
export const FAMILY: readonly string[] = ["mother", "father", "sister", "lina", "nour"];

export const FRIENDS: readonly Friend[] = [
    { id: "huda", name: "Huda" },
    { id: "yousef", name: "Yousef" },
    { id: "mazen", name: "Mazen" },
    { id: "sami", name: "Sami" },
    { id: "maryam", name: "Maryam" },
    { id: "salma", name: "Salma" },
    { id: "amal", name: "Amal" }
];

/** The contact book in Nour's phone: who is in it, the number and a line about them. Numbers are made up. */
export const CONTACT_BOOK: Readonly<Record<string, { readonly name: string; readonly number: string; readonly note: string }>> = {
    salma: { name: "Salma", number: "555 0142", note: "Found again on Fig Lane. She was in the other tent city." }
};
export const CONTACTS_TITLE = "Contacts";
export const CONTACTS_EMPTY = "Nobody yet.";
/** What the sheet says about calling: later chapters give it a use. */
export const CONTACTS_CALL = "You will be able to call from here.";
export const CONTACTS_KEYS = "C: open or close · A or B: close";
