import { VI_DICT } from "./vi";

export type Locale = "en" | "vi";

export const LOCALE_OPTIONS: { value: Locale; label: string }[] = [
  { value: "en", label: "English" },
  { value: "vi", label: "Tiếng Việt" },
];

/** English is the source language, so it has no dictionary. */
const DICTIONARIES: Record<Exclude<Locale, "en">, Record<string, string>> = { vi: VI_DICT };

export function translate(text: string, locale: Locale): string {
  if (locale === "en") return text;
  return DICTIONARIES[locale][text] ?? text;
}
