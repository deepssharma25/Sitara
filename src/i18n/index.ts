/* i18n entry point.
   Usage in a component:
     const t = useT();
     t("task.done")                       → "Done!" / "हो गया!" / "ಆಯ್ತು!" …
     t("task.shabashFrom", { name })      → interpolates {name}
     const line = useQuote("today", kid.name)  → a fun Tara line, rotates daily
*/
import { useCallback, useMemo } from "react";
import { useSettings } from "@/app/SettingsProvider";
import { STRINGS, type StringKey } from "./strings";
import { pickQuote, type QuoteContext } from "./quotes";
import { DEFAULT_LANG, type LangCode } from "./languages";

export * from "./languages";
export type { StringKey } from "./strings";
export type { QuoteContext } from "./quotes";

type Params = Record<string, string | number>;

function interpolate(template: string, params?: Params): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (whole, key: string) =>
    key in params ? String(params[key]) : whole,
  );
}

/** Translate a key into `lang`, falling back to English per-key. */
export function translate(lang: LangCode, key: StringKey, params?: Params): string {
  const template = STRINGS[lang]?.[key] ?? STRINGS[DEFAULT_LANG][key] ?? key;
  return interpolate(template, params);
}

/** The translator for the active language. */
export function useT() {
  const { lang } = useSettings();
  return useCallback((key: StringKey, params?: Params) => translate(lang, key, params), [lang]);
}

/** A fun Tara line for a screen; stable for the day, changes tomorrow. */
export function useQuote(context: QuoteContext, name?: string): string {
  const { lang } = useSettings();
  return useMemo(
    () => interpolate(pickQuote(lang, context), { name: name ?? "" }).replace(/\s+([,.!?])/g, "$1"),
    [lang, context, name],
  );
}
