/* Domain model for Sitara. Mirrors the entities in the handoff README
   (Family / User / Task / TaskInstance / Reward) but flattens today's
   task + its instance into a single `Task` for the kid-facing views. */
import type { IconName, TaraMood } from "@/icons";
import type { LangCode, Localized } from "@/i18n/languages";

/** A string in every language Sitara speaks (English required as fallback). */
export type { Localized };

export type Role = "parent" | "grandparent" | "helper" | "kid";

export type TaskState = "pending" | "awaiting" | "verified" | "redo";

export type Frequency = "once" | "daily" | "weekend";

export interface Kid {
  id: string;
  name: string;
  age: number;
  avatar: IconName;
  stars: number; // spendable balance
  lifetime: number; // total ever earned
  goalId: string | null;
  streak: number;
  best: number;
  weekMap: boolean[]; // 7 days, Mon..Sun — did a chore that day
}

export interface Adult {
  id: string;
  name: string;
  role: Exclude<Role, "kid">;
  avatar: IconName;
}

/** A chore assigned to a kid, carrying the state of today's instance. */
export interface Task {
  id: string;
  kidId: string;
  icon: IconName;
  title: Localized;
  stars: number; // 1..3
  freq: Frequency;
  state: TaskState;
  verifiedBy?: string; // adult name once verified
  redoNote?: Localized; // friendly note when sent back
  minutesAgo?: number; // since it entered `awaiting`
  photoUrl?: string; // proof photo (Storage URL or object URL)
}

export interface Reward {
  id: string;
  title: Localized;
  icon: IconName;
  price: number;
}

export type RedemptionStatus = "pending" | "approved";

/** A privilege a kid has redeemed stars for; a coupon awaiting adult approval. */
export interface Redemption {
  id: string;
  kidId: string;
  rewardId: string;
  status: RedemptionStatus;
  code: string; // e.g. SITA-4821
}

/** Garden companion growth: one stage per 25 lifetime stars, capped at 3. */
export const GARDEN_STAGES: Localized[] = [
  { en: "Sprout", hi: "अंकुर", kn: "ಮೊಳಕೆ", ta: "முளை", te: "మొలక" },
  { en: "Little Plant", hi: "पौधा", kn: "ಸಣ್ಣ ಗಿಡ", ta: "சிறு செடி", te: "చిన్న మొక్క" },
  { en: "Tree", hi: "पेड़", kn: "ಮರ", ta: "மரம்", te: "చెట్టు" },
  { en: "Magic Garden", hi: "जादुई बगीचा", kn: "ಮಾಯಾ ತೋಟ", ta: "மாய தோட்டம்", te: "మాయా తోట" },
];

export const STARS_PER_STAGE = 25;

/** Which companion stage (0..3) a given lifetime-star total has reached. */
export function stageOf(lifetime: number): number {
  return Math.min(3, Math.floor(lifetime / STARS_PER_STAGE));
}

/** Friendly, non-scolding notes a grown-up picks when sending a chore back. */
export const REDO_REASONS: Localized[] = [
  {
    en: "Almost! Just a little more",
    hi: "लगभग! बस थोड़ा और",
    kn: "ಬಹುತೇಕ! ಇನ್ನೂ ಸ್ವಲ್ಪ",
    ta: "கிட்டத்தட்ட! இன்னும் கொஞ்சம்",
    te: "దాదాపు! ఇంకొంచెం",
  },
  {
    en: "Needs one more wipe",
    hi: "एक बार और साफ़ करो",
    kn: "ಇನ್ನೊಮ್ಮೆ ಒರೆಸು",
    ta: "இன்னொரு முறை துடை",
    te: "ఇంకోసారి తుడువు",
  },
  {
    en: "A few things are still out",
    hi: "कुछ चीज़ें अभी बाहर हैं",
    kn: "ಕೆಲವು ವಸ್ತು ಇನ್ನೂ ಹೊರಗಿದೆ",
    ta: "சில பொருட்கள் இன்னும் வெளியே",
    te: "కొన్ని వస్తువులు ఇంకా బయటే",
  },
];

/** Order the kid's Today list: redo first, then to-do, then in-flight, done last. */
export const TASK_SORT: Record<TaskState, number> = {
  redo: 0,
  pending: 1,
  awaiting: 2,
  verified: 3,
};

export type ThemeMode = "light" | "dark" | "system";
/** The chosen app language (kid + verifier screens). */
export type Lang = LangCode;

export interface TaraMoodByProgress {
  mood: TaraMood;
}
