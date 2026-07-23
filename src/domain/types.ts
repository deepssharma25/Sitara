/* Domain model for Sitara. Mirrors the entities in the handoff README
   (Family / User / Task / TaskInstance / Reward) but flattens today's
   task + its instance into a single `Task` for the kid-facing views. */
import type { IconName, TaraMood } from "@/icons";
import type { LangCode, Localized } from "@/i18n/languages";

/** A string in every language Sitara speaks (English required as fallback). */
export type { Localized };

export type Role = "parent" | "grandparent" | "helper" | "kid";

export type TaskState = "pending" | "awaiting" | "verified" | "redo";

/** A chore either happens once, or repeats on chosen weekdays. Named presets
    like "school days" are deliberately NOT stored: they were ambiguous (is
    Saturday a school day? is "weekend" both days?). Instead the exact weekdays
    are always stored and always shown, and the presets are just quick-fills. */
export type Frequency = "once" | "repeats";

/** Quick-fills offered in the Assign wizard — they set `days`, nothing more. */
export const DAY_PRESETS: { key: "daily" | "schooldays" | "weekend"; days: number[] }[] = [
  { key: "daily", days: [0, 1, 2, 3, 4, 5, 6] },
  { key: "schooldays", days: [0, 1, 2, 3, 4] },
  { key: "weekend", days: [5, 6] },
];

/** Weekdays a chore actually runs on (0 = Mon … 6 = Sun). */
export function scheduleDays(freq: Frequency, days?: number[]): number[] {
  return freq === "once" ? [] : (days ?? []);
}

const LEGACY_DAYS: Record<string, number[]> = {
  daily: [0, 1, 2, 3, 4, 5, 6],
  schooldays: [0, 1, 2, 3, 4],
  weekend: [5, 6],
};

/** Tasks saved before the schedule rework stored a named frequency. Fold those
    into the {freq, days} shape so old data keeps working. */
export function normalizeSchedule(freq: string, days?: number[]): { freq: Frequency; days?: number[] } {
  if (freq === "once") return { freq: "once" };
  if (freq === "repeats") return { freq: "repeats", days: days ?? [] };
  if (freq === "custom") return { freq: "repeats", days: days ?? [] };
  return { freq: "repeats", days: LEGACY_DAYS[freq] ?? LEGACY_DAYS.daily };
}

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
  pin?: string; // optional 4-digit lock so an older child's screens stay private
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
  days?: number[]; // 0 = Mon … 6 = Sun, when freq is `repeats`
  onDate?: string; // "YYYY-MM-DD" — the day a one-time chore is due
  startsOn?: string; // "YYYY-MM-DD" — first day a repeating chore runs
  endsOn?: string; // "YYYY-MM-DD" — last day it runs (open-ended if absent)
  remindAt?: string; // "HH:MM" local — the routine time this chore belongs to
  state: TaskState;
  verifiedBy?: string; // adult name once verified
  redoNote?: Localized; // friendly note when sent back
  praise?: Localized; // optional word of praise attached on approval
  minutesAgo?: number; // legacy: minutes since it entered `awaiting` (fallback)
  assignedAt?: string; // ISO — when the chore was assigned
  awaitingSince?: string; // ISO — when it entered `awaiting` (drives live wait time)
  verifiedAt?: string; // ISO — when a grown-up approved
  photoUrl?: string; // proof photo (Storage URL or object URL)
}

/** What happened, and — crucially — when. The activity log stamps every event
    with a full ISO timestamp so the app can read real date / day / time back
    out for the weekly view and wait-time analytics. `bonus` is a complimentary
    star a grown-up hands out as extra appreciation, outside the chore loop. */
export type ActivityType = "assigned" | "completed" | "verified" | "redo" | "bonus";

export interface ActivityEvent {
  id: string;
  kidId: string;
  taskId?: string;
  type: ActivityType;
  at: string; // ISO timestamp — date, day, and time of the event
  stars: number;
  by?: string; // the grown-up who granted it (for bonus stars)
  note?: string; // a short word of appreciation, in whatever language they typed
}

/** Scarcity window for a privilege. Without one, a child can bank stars and
    cash in everything at once, which defeats the self-regulation the reward
    system is meant to teach. */
export type LimitPeriod = "day" | "week" | "month";

export interface RewardLimit {
  count: number;
  per: LimitPeriod;
}

export interface Reward {
  id: string;
  title: Localized;
  icon: IconName;
  price: number;
  /** How often this privilege may be redeemed. Absent = no limit. */
  limit?: RewardLimit;
}

/** The limit choices offered in the parent's privilege menu. */
export const LIMIT_PRESETS: { id: string; limit?: RewardLimit }[] = [
  { id: "none", limit: undefined },
  { id: "day", limit: { count: 1, per: "day" } },
  { id: "week", limit: { count: 1, per: "week" } },
  { id: "week2", limit: { count: 2, per: "week" } },
  { id: "month", limit: { count: 1, per: "month" } },
];

/** Which preset a reward's limit corresponds to (for the selector's state). */
export function limitPresetId(limit?: RewardLimit): string {
  if (!limit) return "none";
  if (limit.per === "day") return "day";
  if (limit.per === "month") return "month";
  return limit.count >= 2 ? "week2" : "week";
}

export type RedemptionStatus = "pending" | "approved";

/** A privilege a kid has redeemed stars for; a coupon awaiting adult approval. */
export interface Redemption {
  id: string;
  kidId: string;
  rewardId: string;
  status: RedemptionStatus;
  code: string; // e.g. SITA-4821
  at: string; // ISO timestamp — when it was redeemed (drives limit windows)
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

/** Warm one-tap praise a grown-up can attach when approving a chore. Optional —
    approving without one stays a single tap, so the queue never slows down. */
export const PRAISE_NOTES: Localized[] = [
  {
    en: "Really well done!",
    hi: "बहुत बढ़िया किया!",
    kn: "ತುಂಬಾ ಚೆನ್ನಾಗಿ ಮಾಡಿದೆ!",
    ta: "மிக அருமையாக செய்தாய்!",
    te: "చాలా బాగా చేశావు!",
  },
  {
    en: "So neat and tidy!",
    hi: "कितना साफ़-सुथरा!",
    kn: "ಎಷ್ಟು ಅಚ್ಚುಕಟ್ಟಾಗಿದೆ!",
    ta: "எவ்வளவு நேர்த்தியாக இருக்கு!",
    te: "ఎంత శుభ్రంగా ఉంది!",
  },
  {
    en: "You did it all by yourself 🎉",
    hi: "तुमने ये सब खुद किया 🎉",
    kn: "ನೀನೇ ಎಲ್ಲಾ ಮಾಡಿದೆ 🎉",
    ta: "நீயே எல்லாம் செய்தாய் 🎉",
    te: "నువ్వే అంతా చేశావు 🎉",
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
