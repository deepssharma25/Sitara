/* Real backend repository: Postgres via Supabase + proof photos in Storage.
   Table shapes are defined in supabase/schema.sql. The kid-facing `Task`
   type flattens a chore and the state of today's instance into one row of
   the `tasks` table (MVP shape for the free tier). */
import { PHOTO_BUCKET, supabase } from "@/lib/supabase";
import {
  TASK_SORT,
  type ActivityEvent,
  type ActivityType,
  type Localized,
  type LimitPeriod,
  type Kid,
  type RedemptionStatus,
  type Task,
  type TaskState,
} from "@/domain/types";
import { normalizeSchedule } from "@/domain/types";
import { weekMapTodayIndex } from "@/domain/insights";
import { GARDEN_THEMES, currentThemeIndex } from "@/domain/garden";
import type { IconName } from "@/icons";
import type {
  BonusResult,
  DeclineResult,
  FamilySnapshot,
  NewRewardInput,
  NewTaskInput,
  RedeemResult,
  SitaraRepo,
  VerifyResult,
} from "./repository";

interface TaskRow {
  id: string;
  kid_id: string;
  icon: string;
  /** Localized JSONB: {"en":"…","hi":"…",…} */
  title: Localized;
  stars: number;
  freq: string;
  days: number[] | null;
  on_date: string | null;
  starts_on: string | null;
  ends_on: string | null;
  remind_at: string | null;
  state: string;
  verified_by: string | null;
  redo_note: Localized | null;
  praise: Localized | null;
  completed_at: string | null;
  photo_url: string | null;
}

function mapTask(r: TaskRow): Task {
  const minutesAgo = r.completed_at
    ? Math.max(0, Math.round((Date.now() - new Date(r.completed_at).getTime()) / 60000))
    : undefined;
  return {
    id: r.id,
    kidId: r.kid_id,
    icon: r.icon as IconName,
    title: r.title,
    stars: r.stars,
    ...normalizeSchedule(r.freq, r.days ?? undefined),
    onDate: r.on_date ?? undefined,
    startsOn: r.starts_on ?? undefined,
    endsOn: r.ends_on ?? undefined,
    remindAt: r.remind_at ?? undefined,
    state: r.state as TaskState,
    verifiedBy: r.verified_by ?? undefined,
    redoNote: r.redo_note ?? undefined,
    praise: r.praise ?? undefined,
    minutesAgo,
    awaitingSince: r.completed_at ?? undefined,
    photoUrl: r.photo_url ?? undefined,
  };
}

interface EventRow {
  id: string;
  kid_id: string;
  task_id: string | null;
  type: string;
  at: string;
  stars: number;
  by: string | null;
  note: string | null;
}

function mapEvent(e: EventRow): ActivityEvent {
  return {
    id: e.id,
    kidId: e.kid_id,
    taskId: e.task_id ?? undefined,
    type: e.type as ActivityType,
    at: e.at,
    stars: e.stars,
    by: e.by ?? undefined,
    note: e.note ?? undefined,
  };
}

interface KidRow {
  id: string;
  family_id: string;
  name: string;
  age: number;
  avatar: string;
  stars: number;
  lifetime: number;
  goal_id: string | null;
  streak: number;
  best: number;
  week_map: boolean[] | null;
  pin: string | null;
}

function mapKid(k: KidRow): Kid {
  return {
    id: k.id,
    name: k.name,
    age: k.age,
    avatar: k.avatar as IconName,
    stars: k.stars,
    lifetime: k.lifetime,
    goalId: k.goal_id,
    streak: k.streak,
    best: k.best,
    weekMap: k.week_map ?? [false, false, false, false, false, false, false],
    pin: k.pin ?? undefined,
  };
}

function requireClient() {
  if (!supabase) throw new Error("Supabase client is not configured");
  return supabase;
}

function couponCode(): string {
  return "SITA-" + Math.floor(1000 + Math.random() * 9000);
}

/** Resolve the family the signed-in user belongs to. */
async function currentFamilyId(): Promise<string> {
  const db = requireClient();
  const { data: userData } = await db.auth.getUser();
  const uid = userData.user?.id;
  if (!uid) throw new Error("Not signed in");
  const { data, error } = await db
    .from("adults")
    .select("family_id")
    .eq("user_id", uid)
    .single();
  if (error) throw error;
  return data.family_id as string;
}

export function createSupabaseRepo(): SitaraRepo {
  return {
    async getFamily(): Promise<FamilySnapshot> {
      const db = requireClient();
      const familyId = await currentFamilyId();
      const [kids, adults, tasks, rewards, redemptions] = await Promise.all([
        db.from("kids").select("*").eq("family_id", familyId),
        db.from("adults").select("*").eq("family_id", familyId),
        db.from("tasks").select("*").eq("family_id", familyId),
        db.from("rewards").select("*").eq("family_id", familyId),
        db.from("redemptions").select("*").eq("family_id", familyId),
      ]);
      for (const r of [kids, adults, tasks, rewards, redemptions]) {
        if (r.error) throw r.error;
      }
      // Activity log is additive analytics — read it best-effort so a family
      // whose project predates the `events` table still loads fine.
      const events = await db.from("events").select("*").eq("family_id", familyId);
      const activity = events.error ? [] : (events.data ?? []).map((e) => mapEvent(e as EventRow));
      return {
        activity,
        kids: (kids.data ?? []).map(mapKid),
        adults: (adults.data ?? []).map((a) => ({
          id: a.id,
          name: a.name,
          role: a.role,
          avatar: a.avatar as IconName,
        })),
        tasks: (tasks.data ?? []).map(mapTask),
        rewards: (rewards.data ?? []).map((r) => ({
          id: r.id,
          title: r.title,
          icon: r.icon as IconName,
          price: r.price,
          limit: r.limit_count ? { count: r.limit_count, per: r.limit_per as LimitPeriod } : undefined,
        })),
        redemptions: (redemptions.data ?? []).map((r) => ({
          id: r.id,
          kidId: r.kid_id,
          rewardId: r.reward_id,
          status: r.status as RedemptionStatus,
          code: r.code,
          at: r.created_at,
        })),
      };
    },

    async listTasksForKid(kidId) {
      const db = requireClient();
      const { data, error } = await db
        .from("tasks")
        .select("*")
        .eq("kid_id", kidId);
      if (error) throw error;
      return (data ?? [])
        .map(mapTask)
        .sort((a, b) => TASK_SORT[a.state] - TASK_SORT[b.state]);
    },

    async completeTask(taskId, photo) {
      const db = requireClient();
      // 1. Upload the proof photo to Storage.
      const path = `${taskId}/${Date.now()}.jpg`;
      const up = await db.storage.from(PHOTO_BUCKET).upload(path, photo, {
        contentType: photo.type || "image/jpeg",
        upsert: true,
      });
      if (up.error) throw up.error;
      const { data: pub } = db.storage.from(PHOTO_BUCKET).getPublicUrl(path);

      // 2. Move the task to `awaiting` (half a star earned; full star on verify).
      const { data, error } = await db
        .from("tasks")
        .update({
          state: "awaiting",
          completed_at: new Date().toISOString(),
          photo_url: pub.publicUrl,
          redo_note: null,
        })
        .eq("id", taskId)
        .select("*")
        .single();
      if (error) throw error;
      return mapTask(data as TaskRow);
    },

    async redeemReward(kidId, rewardId): Promise<RedeemResult> {
      const db = requireClient();
      const familyId = await currentFamilyId();

      const [{ data: kidRow, error: kidErr }, { data: rewardRow, error: rewErr }] =
        await Promise.all([
          db.from("kids").select("*").eq("id", kidId).single(),
          db.from("rewards").select("*").eq("id", rewardId).single(),
        ]);
      if (kidErr) throw kidErr;
      if (rewErr) throw rewErr;
      if (kidRow.stars < rewardRow.price) throw new Error("Not enough stars");

      // Deduct stars, then create the pending coupon.
      const { data: updatedKid, error: updErr } = await db
        .from("kids")
        .update({ stars: kidRow.stars - rewardRow.price })
        .eq("id", kidId)
        .select("*")
        .single();
      if (updErr) throw updErr;

      const code = couponCode();
      const { data: redRow, error: redErr } = await db
        .from("redemptions")
        .insert({ family_id: familyId, kid_id: kidId, reward_id: rewardId, status: "pending", code })
        .select("*")
        .single();
      if (redErr) throw redErr;

      return {
        kid: mapKid(updatedKid as KidRow),
        redemption: {
          id: redRow.id,
          kidId: redRow.kid_id,
          rewardId: redRow.reward_id,
          status: redRow.status as RedemptionStatus,
          code: redRow.code,
          at: redRow.created_at,
        },
      };
    },

    async setGoal(kidId, rewardId) {
      const db = requireClient();
      const { data, error } = await db
        .from("kids")
        .update({ goal_id: rewardId })
        .eq("id", kidId)
        .select("*")
        .single();
      if (error) throw error;
      return mapKid(data as KidRow);
    },

    async setKidPin(kidId, pin) {
      const db = requireClient();
      const { data, error } = await db
        .from("kids")
        .update({ pin })
        .eq("id", kidId)
        .select("*")
        .single();
      if (error) throw error;
      return mapKid(data as KidRow);
    },

    async grantBonus(kidId, stars, byName, note): Promise<BonusResult> {
      const db = requireClient();
      const { data: kidRow, error: kErr } = await db.from("kids").select("*").eq("id", kidId).single();
      if (kErr) throw kErr;
      const amount = Math.max(1, Math.min(3, Math.round(stars)));
      const at = new Date().toISOString();
      const { data: updatedKid, error: uErr } = await db
        .from("kids")
        .update({ stars: kidRow.stars + amount, lifetime: kidRow.lifetime + amount })
        .eq("id", kidId)
        .select("*")
        .single();
      if (uErr) throw uErr;
      const event: ActivityEvent = { id: "ev" + Date.now(), kidId, type: "bonus", at, stars: amount, by: byName, note: note?.trim() || undefined };
      // Best-effort log — the star grant must not fail because analytics did.
      await db.from("events").insert({ id: event.id, family_id: kidRow.family_id, kid_id: kidId, type: "bonus", at, stars: amount, by: byName, note: note?.trim() || null });
      return { kid: mapKid(updatedKid as KidRow), event };
    },

    async verifyTask(taskId, byName, praise): Promise<VerifyResult> {
      const db = requireClient();
      const { data: taskRow, error: tErr } = await db.from("tasks").select("*").eq("id", taskId).single();
      if (tErr) throw tErr;
      const { data: kidRow, error: kErr } = await db.from("kids").select("*").eq("id", taskRow.kid_id).single();
      if (kErr) throw kErr;

      const before = currentThemeIndex(kidRow.lifetime);
      const newLifetime = kidRow.lifetime + taskRow.stars;
      const after = currentThemeIndex(newLifetime);
      const unlockedTheme = after > before ? GARDEN_THEMES[after] : null;

      // Mark today's slot on the weekMap so the weekly strip stays live.
      const weekMap: boolean[] = (kidRow.week_map ?? [false, false, false, false, false, false, false]).slice();
      weekMap[weekMapTodayIndex()] = true;

      const at = new Date().toISOString();
      const [{ data: updatedKid, error: ukErr }, { data: updatedTask, error: utErr }] = await Promise.all([
        db.from("kids").update({ stars: kidRow.stars + taskRow.stars, lifetime: newLifetime, week_map: weekMap }).eq("id", kidRow.id).select("*").single(),
        db.from("tasks").update({ state: "verified", verified_by: byName, praise: praise ?? null, redo_note: null }).eq("id", taskId).select("*").single(),
      ]);
      if (ukErr) throw ukErr;
      if (utErr) throw utErr;

      // Log the timestamped event (best-effort; analytics must not break approval).
      const event: ActivityEvent = { id: "ev" + Date.now(), kidId: kidRow.id, taskId, type: "verified", at, stars: taskRow.stars };
      await db.from("events").insert({ id: event.id, family_id: kidRow.family_id, kid_id: kidRow.id, task_id: taskId, type: "verified", at, stars: taskRow.stars });

      return { task: mapTask(updatedTask as TaskRow), kid: mapKid(updatedKid as KidRow), unlockedTheme, event };
    },

    async redoTask(taskId, note: Localized) {
      const db = requireClient();
      const { data, error } = await db
        .from("tasks")
        .update({ state: "redo", redo_note: note, completed_at: null })
        .eq("id", taskId)
        .select("*")
        .single();
      if (error) throw error;
      return mapTask(data as TaskRow);
    },

    async createTask(input: NewTaskInput) {
      const db = requireClient();
      const familyId = await currentFamilyId();
      const { data, error } = await db
        .from("tasks")
        .insert({
          id: "t" + Date.now(),
          family_id: familyId,
          kid_id: input.kidId,
          icon: input.icon,
          title: input.title,
          stars: input.stars,
          freq: input.freq,
          days: input.days ?? null,
          on_date: input.onDate ?? null,
          starts_on: input.startsOn ?? null,
          ends_on: input.endsOn ?? null,
          remind_at: input.remindAt ?? null,
          state: "pending",
        })
        .select("*")
        .single();
      if (error) throw error;
      return mapTask(data as TaskRow);
    },

    async approveRedemption(id) {
      const db = requireClient();
      const { data, error } = await db
        .from("redemptions")
        .update({ status: "approved" })
        .eq("id", id)
        .select("*")
        .single();
      if (error) throw error;
      return { id: data.id, kidId: data.kid_id, rewardId: data.reward_id, status: data.status, code: data.code, at: data.created_at };
    },

    async declineRedemption(id): Promise<DeclineResult> {
      const db = requireClient();
      const { data: red, error: rErr } = await db.from("redemptions").select("*").eq("id", id).single();
      if (rErr) throw rErr;
      const { data: reward } = await db.from("rewards").select("price").eq("id", red.reward_id).single();
      const { data: kidRow, error: kErr } = await db.from("kids").select("*").eq("id", red.kid_id).single();
      if (kErr) throw kErr;
      const { data: refunded, error: uErr } = await db
        .from("kids")
        .update({ stars: kidRow.stars + (reward?.price ?? 0) })
        .eq("id", red.kid_id)
        .select("*")
        .single();
      if (uErr) throw uErr;
      const { error: dErr } = await db.from("redemptions").delete().eq("id", id);
      if (dErr) throw dErr;
      return { removedId: id, kid: mapKid(refunded as KidRow) };
    },

    async updateRewardPrice(rewardId, price) {
      const db = requireClient();
      const { data, error } = await db
        .from("rewards")
        .update({ price: Math.max(1, price) })
        .eq("id", rewardId)
        .select("*")
        .single();
      if (error) throw error;
      return { id: data.id, title: data.title as Localized, icon: data.icon as IconName, price: data.price };
    },

    async updateRewardLimit(rewardId, limit) {
      const db = requireClient();
      const { data, error } = await db
        .from("rewards")
        .update({ limit_count: limit?.count ?? null, limit_per: limit?.per ?? null })
        .eq("id", rewardId)
        .select("*")
        .single();
      if (error) throw error;
      return { id: data.id, title: data.title as Localized, icon: data.icon as IconName, price: data.price, limit };
    },

    async createReward(input: NewRewardInput) {
      const db = requireClient();
      const familyId = await currentFamilyId();
      const { data, error } = await db
        .from("rewards")
        .insert({
          id: "rw" + Date.now(),
          family_id: familyId,
          title: input.title,
          icon: input.icon,
          price: Math.max(1, input.price),
          limit_count: input.limit?.count ?? null,
          limit_per: input.limit?.per ?? null,
        })
        .select("*")
        .single();
      if (error) throw error;
      return { id: data.id, title: data.title as Localized, icon: data.icon as IconName, price: data.price };
    },
  };
}
