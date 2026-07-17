/* Real backend repository: Postgres via Supabase + proof photos in Storage.
   Table shapes are defined in supabase/schema.sql. The kid-facing `Task`
   type flattens a chore and the state of today's instance into one row of
   the `tasks` table (MVP shape for the free tier). */
import { PHOTO_BUCKET, supabase } from "@/lib/supabase";
import {
  TASK_SORT,
  type Localized,
  type Frequency,
  type Kid,
  type RedemptionStatus,
  type Task,
  type TaskState,
} from "@/domain/types";
import { GARDEN_THEMES, currentThemeIndex } from "@/domain/garden";
import type { IconName } from "@/icons";
import type {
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
  state: string;
  verified_by: string | null;
  redo_note: Localized | null;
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
    freq: r.freq as Frequency,
    state: r.state as TaskState,
    verifiedBy: r.verified_by ?? undefined,
    redoNote: r.redo_note ?? undefined,
    minutesAgo,
    photoUrl: r.photo_url ?? undefined,
  };
}

interface KidRow {
  id: string;
  name: string;
  age: number;
  avatar: string;
  stars: number;
  lifetime: number;
  goal_id: string | null;
  streak: number;
  best: number;
  week_map: boolean[] | null;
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
      return {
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
        })),
        redemptions: (redemptions.data ?? []).map((r) => ({
          id: r.id,
          kidId: r.kid_id,
          rewardId: r.reward_id,
          status: r.status as RedemptionStatus,
          code: r.code,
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

    async verifyTask(taskId, byName): Promise<VerifyResult> {
      const db = requireClient();
      const { data: taskRow, error: tErr } = await db.from("tasks").select("*").eq("id", taskId).single();
      if (tErr) throw tErr;
      const { data: kidRow, error: kErr } = await db.from("kids").select("*").eq("id", taskRow.kid_id).single();
      if (kErr) throw kErr;

      const before = currentThemeIndex(kidRow.lifetime);
      const newLifetime = kidRow.lifetime + taskRow.stars;
      const after = currentThemeIndex(newLifetime);
      const unlockedTheme = after > before ? GARDEN_THEMES[after] : null;

      const [{ data: updatedKid, error: ukErr }, { data: updatedTask, error: utErr }] = await Promise.all([
        db.from("kids").update({ stars: kidRow.stars + taskRow.stars, lifetime: newLifetime }).eq("id", kidRow.id).select("*").single(),
        db.from("tasks").update({ state: "verified", verified_by: byName, redo_note: null }).eq("id", taskId).select("*").single(),
      ]);
      if (ukErr) throw ukErr;
      if (utErr) throw utErr;

      return { task: mapTask(updatedTask as TaskRow), kid: mapKid(updatedKid as KidRow), unlockedTheme };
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
      return { id: data.id, kidId: data.kid_id, rewardId: data.reward_id, status: data.status, code: data.code };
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
        })
        .select("*")
        .single();
      if (error) throw error;
      return { id: data.id, title: data.title as Localized, icon: data.icon as IconName, price: data.price };
    },
  };
}
