/* App-wide theme (light / dark / system) and kid-screen language (en / hi).
   Applies `.dark` and `.hindi` on <body> exactly like the prototype, and
   follows the OS theme when set to "system". Persisted to localStorage. */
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
  lang: Lang;
  isDark: boolean;
  setTheme: (t: ThemeMode) => void;
  toggleTheme: () => void;
  setLang: (l: Lang) => void;
}

const SettingsContext = createContext<SettingsValue | null>(null);
const KEY = "sitara.settings.v1";

function prefersDark() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [{ theme, lang }, set] = useState<{ theme: ThemeMode; lang: Lang }>(() => {
    const fallback = { theme: "system" as ThemeMode, lang: DEFAULT_LANG };
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return fallback;
      const saved = JSON.parse(raw) as { theme?: ThemeMode; lang?: unknown };
      return {
        theme: saved.theme ?? fallback.theme,
        // Guard against a language that no longer exists (or an older shape).
        lang: isLangCode(saved.lang) ? saved.lang : fallback.lang,
      };
    } catch {
      return fallback;
    }
  });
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
      localStorage.setItem(KEY, JSON.stringify({ theme, lang }));
    } catch {
      /* ignore */
    }
  }, [theme, lang]);

  const setTheme = useCallback((t: ThemeMode) => set((s) => ({ ...s, theme: t })), []);
  const toggleTheme = useCallback(
    () => set((s) => ({ ...s, theme: isDark ? "light" : "dark" })),
    [isDark],
  );
  const setLang = useCallback((l: Lang) => set((s) => ({ ...s, lang: l })), []);

  const value = useMemo(
    () => ({ theme, lang, isDark, setTheme, toggleTheme, setLang }),
    [theme, lang, isDark, setTheme, toggleTheme, setLang],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used within <SettingsProvider>");
  return ctx;
}
