/* The languages Sitara speaks.
   Kid + verifier screens are fully localized; the parent console stays English
   (per the handoff spec) since it's the management surface.

   ── Adding a language ──────────────────────────────────────────────────────
   1. Add its code here (e.g. `mr`) + an entry in LANGUAGES with its native name.
   2. Add the same key set to `strings.ts`, `quotes.ts`, and the localized data
      (domain/seed.ts, domain/library.ts, domain/garden.ts, REDO_REASONS).
   TypeScript will error on anything you miss — that's the safety net.
   Any key you don't translate falls back to English, so nothing ever renders blank.
*/

export const LANG_CODES = ["en", "hi", "kn", "ta", "te"] as const;
export type LangCode = (typeof LANG_CODES)[number];

export interface Language {
  code: LangCode;
  /** Name in the language itself — what the picker shows. */
  native: string;
  /** English name, for the parent console / accessibility. */
  english: string;
  /** Short label for the compact top-bar button. */
  short: string;
}

export const LANGUAGES: Language[] = [
  { code: "en", native: "English", english: "English", short: "A" },
  { code: "hi", native: "हिंदी", english: "Hindi", short: "अ" },
  { code: "kn", native: "ಕನ್ನಡ", english: "Kannada", short: "ಕ" },
  { code: "ta", native: "தமிழ்", english: "Tamil", short: "த" },
  { code: "te", native: "తెలుగు", english: "Telugu", short: "త" },
];

export const DEFAULT_LANG: LangCode = "en";

export function isLangCode(v: unknown): v is LangCode {
  return typeof v === "string" && (LANG_CODES as readonly string[]).includes(v);
}

/** A string translated into every language. English is required as the fallback. */
export type Localized = { en: string } & Partial<Record<LangCode, string>>;

/** Resolve a localized value for a language, falling back to English. */
export function loc(value: Localized | undefined, lang: LangCode): string {
  if (!value) return "";
  return value[lang] ?? value.en;
}
