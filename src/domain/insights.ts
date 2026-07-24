/* The analytics brain. Pure functions that read the activity log (real ISO
   timestamps) and today's tasks, and answer the questions the parent Home
   screen asks: how long are chores waiting, how many got done this week, and
   which days each child was active. Kept side-effect-free so it's easy to test
   and reuse from any screen. */
import type { ActivityEvent, Task } from "./types";

const DAY_MS = 86_400_000;
const WEEK = 7;

/** Local midnight for a date, as a millisecond timestamp. */
function startOfDay(d: Date): number {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x.getTime();
}

/** Live minutes a chore has been waiting for a cheer. Prefers the real
    `awaitingSince` timestamp; falls back to the legacy static `minutesAgo`. */
export function minutesWaiting(task: Task): number {
  if (task.awaitingSince) {
    return Math.max(0, Math.round((Date.now() - new Date(task.awaitingSince).getTime()) / 60_000));
  }
  return task.minutesAgo ?? 0;
}

/** Average wait, in minutes, across the chores currently awaiting approval. */
export function avgWaitMinutes(awaiting: Task[]): number {
  if (!awaiting.length) return 0;
  const total = awaiting.reduce((sum, t) => sum + minutesWaiting(t), 0);
  return Math.round(total / awaiting.length);
}

/** The 7 calendar days ending today (oldest → newest) as local-midnight Dates. */
export function last7Days(): Date[] {
  const today = startOfDay(new Date());
  return Array.from({ length: WEEK }, (_, i) => new Date(today - (WEEK - 1 - i) * DAY_MS));
}

/** Millisecond cut-off for "within the last 7 days" (start of the 7th day back). */
function weekStart(): number {
  return startOfDay(new Date()) - (WEEK - 1) * DAY_MS;
}

/** `verified` events for one child in the last 7 days. */
function weekVerified(kidId: string, activity: ActivityEvent[]): ActivityEvent[] {
  const since = weekStart();
  return activity.filter(
    (e) => e.kidId === kidId && e.type === "verified" && new Date(e.at).getTime() >= since,
  );
}

/** Chores a child got verified this week. */
export function weekCountForKid(kidId: string, activity: ActivityEvent[]): number {
  return weekVerified(kidId, activity).length;
}

/** Chores the whole family got verified this week. */
export function familyWeekCount(activity: ActivityEvent[]): number {
  const since = weekStart();
  return activity.filter((e) => e.type === "verified" && new Date(e.at).getTime() >= since).length;
}

/** Stars a child actually earned in the last 7 days (used for a "days at your
    pace" projection in the shop). Sums the star value of verified chores. */
export function weekStarsForKid(kidId: string, activity: ActivityEvent[]): number {
  return weekVerified(kidId, activity).reduce((sum, e) => sum + e.stars, 0);
}

/** How many days, at the child's recent earning pace, until they can afford a
    reward `needed` stars away. Null when there's no recent pace to project from
    (so the shop shows nothing rather than an infinite / discouraging estimate). */
export function daysToAfford(needed: number, weekStars: number): number | null {
  if (needed <= 0) return 0;
  const perDay = weekStars / WEEK;
  if (perDay <= 0) return null;
  return Math.max(1, Math.ceil(needed / perDay));
}

/** 7 booleans (oldest → newest, Mon-style strip): did this child get a chore
    verified on that calendar day? Drives the per-child activity dots. */
export function weekStripForKid(kidId: string, activity: ActivityEvent[]): boolean[] {
  const days = last7Days().map((d) => startOfDay(d));
  const active = new Set(weekVerified(kidId, activity).map((e) => startOfDay(new Date(e.at))));
  return days.map((d) => active.has(d));
}

/** Index into a Mon..Sun weekMap for today (Mon = 0 … Sun = 6). */
export function weekMapTodayIndex(): number {
  return (new Date().getDay() + 6) % WEEK;
}
