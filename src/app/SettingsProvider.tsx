/* App-wide theme (light / dark / system) and the reading language.

   Language is stored PER PERSON, not per device. Sitara is deliberately
   multi-generational and often lives on one shared phone, so a parent reading
   English and a Dadi reading Kannada must both be served. Whoever is marked as
   using the app (`actingAdultId`) gets their own language; the kid screens use
   their own slot. Theme stays device-wide — it follows the screen, not the reader. */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Lang, ThemeMode } from "@/domain/types";
import { DEFAULT_LANG, isLangCode } from "@/i18n/languages";

interface SettingsValue {
  theme: ThemeMode;
  /** The acting person's language (falls back to the shared default). */
  lang: Lang;
  isDark: boolean;
  /** Which adult is using the app right now — drives language AND permissions. */
  actingAdultId: string | null;
  setActingAdultId: (id: string | null) => void;
  setTheme: (t: ThemeMode) => void;
  toggleTheme: () => void;
  /** Sets the language for whoever is currently acting. */
  setLang: (l: Lang) => void;
}

const SettingsContext = createContext<SettingsValue | null>(null);
const KEY = "sitara.settings.v1";

function prefersDark() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;
}

/** Slot a language is stored under when nobody is marked as acting. */
const SHARED = "_shared";

interface Stored {
  theme: ThemeMode;
  langByUser: Record<string, Lang>;
  actingAdultId: string | null;
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [{ theme, langByUser, actingAdultId }, set] = useState<Stored>(() => {
    const fallback: Stored = { theme: "system", langByUser: {}, actingAdultId: null };
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return fallback;
      const saved = JSON.parse(raw) as Partial<Stored> & { lang?: unknown };
      // Migrate the old single global language into the shared slot.
      const byUser: Record<string, Lang> = {};
      for (const [k, v] of Object.entries(saved.langByUser ?? {})) {
        if (isLangCode(v)) byUser[k] = v;
      }
      if (!Object.keys(byUser).length && isLangCode(saved.lang)) byUser[SHARED] = saved.lang;
      return {
        theme: saved.theme ?? fallback.theme,
        langByUser: byUser,
        actingAdultId: saved.actingAdultId ?? null,
      };
    } catch {
      return fallback;
    }
  });

  const slot = actingAdultId ?? SHARED;
  // Fall back to the shared choice so a new member isn't dropped into English.
  const lang: Lang = langByUser[slot] ?? langByUser[SHARED] ?? DEFAULT_LANG;
  const [systemDark, setSystemDark] = useState(prefersDark());

  // Follow the OS theme while in "system" mode.
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!mq) return;
    const onChange = () => setSystemDark(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const isDark = theme === "dark" || (theme === "system" && systemDark);

  useEffect(() => {
    document.body.classList.toggle("dark", isDark);
    // Helps browsers pick the right font + line-breaking for Indic scripts.
    document.documentElement.setAttribute("lang", lang);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", isDark ? "#141639" : "#FFF4E3");
  }, [isDark, lang]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ theme, langByUser, actingAdultId }));
    } catch {
      /* ignore */
    }
  }, [theme, langByUser, actingAdultId]);

  const setTheme = useCallback((t: ThemeMode) => set((s) => ({ ...s, theme: t })), []);
  const toggleTheme = useCallback(
    () => set((s) => ({ ...s, theme: isDark ? "light" : "dark" })),
    [isDark],
  );
  const setLang = useCallback(
    (l: Lang) =>
      set((s) => ({ ...s, langByUser: { ...s.langByUser, [s.actingAdultId ?? SHARED]: l } })),
    [],
  );
  const setActingAdultId = useCallback((id: string | null) => set((s) => ({ ...s, actingAdultId: id })), []);

  const value = useMemo(
    () => ({ theme, lang, isDark, actingAdultId, setActingAdultId, setTheme, toggleTheme, setLang }),
    [theme, lang, isDark, actingAdultId, setActingAdultId, setTheme, toggleTheme, setLang],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within <SettingsProvider>");
  return ctx;
}
