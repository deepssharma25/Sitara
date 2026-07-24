/* The Garden journey — a road of themed milestones the child unlocks by
   earning LIFETIME stars (which only ever go up, so the journey never
   regresses). Themes follow the Indian year: seasons and festivals. Each
   milestone reuses the bespoke Companion art (stage 0..3) on a themed scene;
   genuinely new companion creatures per theme are a later design task. */

import type { Localized } from "@/i18n/languages";

export type GardenMotif = "leaves" | "rain" | "diya" | "holi" | "wheat" | "snow" | "stars";

export interface GardenTheme {
  id: string;
  /** Milestone name, in every language. */
  name: Localized;
  /** Lifetime stars needed to unlock this milestone. */
  at: number;
  /** Which Companion growth stage (0..3) to show in this scene. */
  stage: number;
  /** Scene sky gradient [top, bottom]. */
  sky: [string, string];
  ground: string;
  accent: string;
  motif: GardenMotif;
  /** Scene is dark → use light text on it. */
  dark?: boolean;
  /** Roughly when this festival/season falls in the Indian year, as an inclusive
      month range [start, end] (1 = Jan). May wrap (e.g. [12, 1] for winter).
      Drives a gentle "in season now" highlight — approximate on purpose, since
      festival dates shift year to year. Absent = never spotlighted. */
  season?: [number, number];
}

export const GARDEN_THEMES: GardenTheme[] = [
  {
    id: "spring", at: 0, stage: 0, sky: ["#EAF7E4", "#FFF7E8"], ground: "#8FCF87", accent: "#57B26A", motif: "leaves",
    name: { en: "Sprout Garden", hi: "अंकुर बगीचा", kn: "ಮೊಳಕೆ ತೋಟ", ta: "முளை தோட்டம்", te: "మొలక తోట" },
  },
  {
    id: "monsoon", at: 25, stage: 1, sky: ["#9FB6C9", "#CBD8E0"], ground: "#6FA09B", accent: "#3E7C8C", motif: "rain", season: [6, 9],
    name: { en: "Monsoon Garden", hi: "मानसून बगीचा", kn: "ಮಳೆಗಾಲದ ತೋಟ", ta: "மழைக்கால தோட்டம்", te: "వర్షాకాల తోట" },
  },
  {
    id: "diwali", at: 50, stage: 2, sky: ["#3A2A5C", "#6B4A6E"], ground: "#5A3A22", accent: "#FFAD33", motif: "diya", dark: true, season: [10, 11],
    name: { en: "Diwali Garden", hi: "दिवाली बगीचा", kn: "ದೀಪಾವಳಿ ತೋಟ", ta: "தீபாவளி தோட்டம்", te: "దీపావళి తోట" },
  },
  {
    id: "holi", at: 90, stage: 2, sky: ["#FFF0F6", "#F1E9FF"], ground: "#C98AB4", accent: "#E2557C", motif: "holi", season: [3, 3],
    name: { en: "Holi Garden", hi: "होली बगीचा", kn: "ಹೋಳಿ ತೋಟ", ta: "ஹோலி தோட்டம்", te: "హోళీ తోట" },
  },
  {
    id: "harvest", at: 140, stage: 3, sky: ["#FFEFC9", "#FFE0A0"], ground: "#D9A441", accent: "#C97A2B", motif: "wheat", season: [1, 1],
    name: { en: "Harvest Fields", hi: "फसल के खेत", kn: "ಸುಗ್ಗಿ ಹೊಲ", ta: "அறுவடை வயல்", te: "పంట పొలాలు" },
  },
  {
    id: "himalaya", at: 210, stage: 3, sky: ["#DCEBF7", "#F2F7FF"], ground: "#E4EEF8", accent: "#7FA8D0", motif: "snow", season: [12, 1],
    name: { en: "Himalayan Garden", hi: "हिमालयी बगीचा", kn: "ಹಿಮಾಲಯ ತೋಟ", ta: "இமயமலை தோட்டம்", te: "హిమాలయ తోట" },
  },
  {
    id: "night", at: 300, stage: 3, sky: ["#141639", "#22265E"], ground: "#2A2E60", accent: "#FFD75E", motif: "stars", dark: true,
    name: { en: "Starlit Sky", hi: "तारों भरा आकाश", kn: "ನಕ್ಷತ್ರಗಳ ಆಕಾಶ", ta: "நட்சத்திர வானம்", te: "నక్షత్రాల ఆకాశం" },
  },
];

/** Number of themes unlocked at a given lifetime-star total (always ≥ 1). */
export function unlockedCount(lifetime: number): number {
  return Math.max(1, GARDEN_THEMES.filter((t) => lifetime >= t.at).length);
}

/** Index of the highest unlocked (current) theme. */
export function currentThemeIndex(lifetime: number): number {
  return unlockedCount(lifetime) - 1;
}

export interface GardenProgress {
  index: number;
  theme: GardenTheme;
  isMax: boolean;
  next: GardenTheme | null;
  /** Stars still needed to unlock `next` (0 at max). */
  toNext: number;
  /** 0..100 progress through the current milestone toward the next. */
  pct: number;
}

export function gardenProgress(lifetime: number): GardenProgress {
  const index = currentThemeIndex(lifetime);
  const theme = GARDEN_THEMES[index];
  const next = GARDEN_THEMES[index + 1] ?? null;
  if (!next) {
    return { index, theme, isMax: true, next: null, toNext: 0, pct: 100 };
  }
  const span = next.at - theme.at;
  const into = lifetime - theme.at;
  return {
    index,
    theme,
    isMax: false,
    next,
    toNext: Math.max(0, next.at - lifetime),
    pct: Math.max(0, Math.min(100, Math.round((into / span) * 100))),
  };
}

/** Is this theme's festival/season roughly happening right now? Uses the local
    month against the theme's approximate window (handles winter wrap-around). */
export function themeInSeason(theme: GardenTheme, month = new Date().getMonth() + 1): boolean {
  if (!theme.season) return false;
  const [a, b] = theme.season;
  return a <= b ? month >= a && month <= b : month >= a || month <= b;
}

/** The one theme in season right now (if any), for the festival spotlight. */
export function inSeasonTheme(month = new Date().getMonth() + 1): GardenTheme | null {
  return GARDEN_THEMES.find((t) => themeInSeason(t, month)) ?? null;
}
